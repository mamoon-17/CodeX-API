import { Result, ok, err } from "neverthrow";
import Stripe from "stripe";
import { Repository } from "typeorm";
import { getDataSource } from "../../datasource";
import {
  constructWebhookEvent,
  createCheckoutSession,
  getOrCreateCustomer,
  retrieveCheckoutSession,
  retrieveSubscription,
} from "../../services/stripe.service";
import { AppError } from "../../types/appError.types";
import { appError } from "../../utils/appError";
import { User } from "../user/user.entity";
import { getPlanById, SUBSCRIPTION_PLANS } from "./plans.config";
import { StripeWebhookEvent } from "./stripe-webhook-event.entity";
import {
  AuthUser,
  CheckoutInput,
  CheckoutResult,
  ConfirmCheckoutInput,
  PublicPlan,
  SubscriptionStatus,
  SubscriptionStatusResult,
} from "./subscription.types";

const ACTIVE_STATUSES: SubscriptionStatus[] = ["active", "trialing"];

function getUserRepo(): Result<Repository<User>, AppError> {
  try {
    const ds = getDataSource();
    if (!ds.isInitialized) {
      return err(appError("Database not initialized", 500, "INTERNAL_ERROR"));
    }
    return ok(ds.getRepository(User));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(appError(message, 500, "INTERNAL_ERROR"));
  }
}

function getWebhookEventRepo(): Result<Repository<StripeWebhookEvent>, AppError> {
  try {
    const ds = getDataSource();
    if (!ds.isInitialized) {
      return err(appError("Database not initialized", 500, "INTERNAL_ERROR"));
    }
    return ok(ds.getRepository(StripeWebhookEvent));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(appError(message, 500, "INTERNAL_ERROR"));
  }
}

function toSubscriptionStatus(status: string): SubscriptionStatus {
  const allowed: SubscriptionStatus[] = [
    "inactive",
    "active",
    "trialing",
    "past_due",
    "canceled",
  ];
  return allowed.includes(status as SubscriptionStatus)
    ? (status as SubscriptionStatus)
    : "inactive";
}

function planIdFromPriceId(priceId: string | null): string | null {
  if (!priceId) {
    return null;
  }
  const plan = SUBSCRIPTION_PLANS.find((p) => p.priceId === priceId);
  return plan?.id ?? null;
}

function mapUserToStatus(user: User): SubscriptionStatusResult {
  return {
    subscriptionStatus: toSubscriptionStatus(user.subscriptionStatus),
    planId: planIdFromPriceId(user.stripePriceId),
    currentPeriodEnd: user.subscriptionCurrentPeriodEnd
      ? user.subscriptionCurrentPeriodEnd.toISOString()
      : null,
  };
}

async function findUserById(
  repo: Repository<User>,
  userId: string,
): Promise<Result<User, AppError>> {
  const user = await repo.findOne({ where: { id: userId } });
  if (!user) {
    return err(appError("User not found", 404, "INTERNAL_ERROR"));
  }
  return ok(user);
}

function getSubscriptionPeriodEnd(
  subscription: Stripe.Subscription,
): Date | null {
  const periodEnd = subscription.current_period_end;
  if (typeof periodEnd !== "number") {
    return null;
  }
  return new Date(periodEnd * 1000);
}

async function applySubscriptionToUser(
  user: User,
  subscription: Stripe.Subscription,
): Promise<void> {
  user.stripeSubscriptionId = subscription.id;
  user.subscriptionStatus = subscription.status;
  user.stripePriceId = subscription.items.data[0]?.price.id ?? null;
  user.subscriptionCurrentPeriodEnd = getSubscriptionPeriodEnd(subscription);
}

export function listPlans(): PublicPlan[] {
  return SUBSCRIPTION_PLANS.map(({ id, name, description }) => ({
    id,
    name,
    description,
  }));
}

export async function createCheckout(
  authUser: AuthUser,
  input: CheckoutInput,
): Promise<Result<CheckoutResult, AppError>> {
  const plan = getPlanById(input.planId);
  if (!plan) {
    return err(appError("Invalid plan selected", 400, "INVALID_PLAN"));
  }

  if (!plan.priceId) {
    return err(
      appError(
        `Stripe price ID is not configured for the ${plan.id} plan`,
        500,
        "INTERNAL_ERROR",
      ),
    );
  }

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const userResult = await findUserById(repo, authUser.id);
    if (userResult.isErr()) {
      return err(userResult.error);
    }

    const user = userResult.value;

    if (ACTIVE_STATUSES.includes(toSubscriptionStatus(user.subscriptionStatus))) {
      return err(
        appError("You already have an active subscription", 409, "ALREADY_SUBSCRIBED"),
      );
    }

    const customerResult = await getOrCreateCustomer(user, repo);
    if (customerResult.isErr()) {
      return err(customerResult.error);
    }

    const sessionResult = await createCheckoutSession(
      user,
      customerResult.value,
      plan.priceId,
      plan.id,
    );
    if (sessionResult.isErr()) {
      return err(sessionResult.error);
    }

    return ok({ checkoutUrl: sessionResult.value });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(
      appError(`Failed to create checkout: ${message}`, 500, "INTERNAL_ERROR"),
    );
  }
}

export async function confirmCheckoutSession(
  input: ConfirmCheckoutInput,
  authUser?: AuthUser,
): Promise<Result<SubscriptionStatusResult, AppError>> {
  const sessionResult = await retrieveCheckoutSession(input.sessionId);
  if (sessionResult.isErr()) {
    return err(sessionResult.error);
  }

  const session = sessionResult.value;
  const sessionUserId =
    session.metadata?.userId ?? session.client_reference_id ?? null;

  if (!sessionUserId) {
    return err(
      appError(
        "Checkout session missing user reference",
        400,
        "VALIDATION_ERROR",
      ),
    );
  }

  if (authUser && sessionUserId !== authUser.id) {
    return err(
      appError(
        "Checkout session does not belong to this user",
        403,
        "UNAUTHORIZED",
      ),
    );
  }

  if (session.status !== "complete") {
    return err(
      appError("Checkout session is not complete yet", 400, "VALIDATION_ERROR"),
    );
  }

  if (
    session.payment_status !== "paid" &&
    session.payment_status !== "no_payment_required"
  ) {
    return err(
      appError("Payment has not been completed", 400, "VALIDATION_ERROR"),
    );
  }

  const syncResult = await handleCheckoutSessionCompleted(session);
  if (syncResult.isErr()) {
    return err(syncResult.error);
  }

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const userResult = await findUserById(repoResult.value, sessionUserId);
  if (userResult.isErr()) {
    return err(userResult.error);
  }

  return ok(mapUserToStatus(userResult.value));
}

export async function getSubscriptionStatus(
  authUser: AuthUser,
): Promise<Result<SubscriptionStatusResult, AppError>> {
  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;

  try {
    const userResult = await findUserById(repo, authUser.id);
    if (userResult.isErr()) {
      return err(userResult.error);
    }

    return ok(mapUserToStatus(userResult.value));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(
      appError(`Failed to get subscription status: ${message}`, 500, "INTERNAL_ERROR"),
    );
  }
}

async function isEventProcessed(eventId: string): Promise<boolean> {
  const repoResult = getWebhookEventRepo();
  if (repoResult.isErr()) {
    return false;
  }

  const existing = await repoResult.value.findOne({ where: { eventId } });
  return existing !== null;
}

async function markEventProcessed(
  eventId: string,
  eventType: string,
): Promise<Result<void, AppError>> {
  const repoResult = getWebhookEventRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const record = repoResult.value.create({ eventId, eventType });
  await repoResult.value.save(record);
  return ok(undefined);
}

async function resolveUserFromCheckoutSession(
  repo: Repository<User>,
  session: Stripe.Checkout.Session,
): Promise<Result<User, AppError>> {
  const userId =
    session.metadata?.userId ?? session.client_reference_id ?? null;

  if (!userId) {
    return err(
      appError("Checkout session missing user reference", 400, "INTERNAL_ERROR"),
    );
  }

  return findUserById(repo, userId);
}

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session,
): Promise<Result<void, AppError>> {
  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;
  const userResult = await resolveUserFromCheckoutSession(repo, session);
  if (userResult.isErr()) {
    return err(userResult.error);
  }

  const user = userResult.value;

  if (session.customer && typeof session.customer === "string") {
    user.stripeCustomerId = session.customer;
  }

  if (session.subscription) {
    let subscription: Stripe.Subscription;

    if (typeof session.subscription === "string") {
      const subResult = await retrieveSubscription(session.subscription);
      if (subResult.isErr()) {
        return err(subResult.error);
      }
      subscription = subResult.value;
    } else {
      subscription = session.subscription;
    }

    await applySubscriptionToUser(user, subscription);
  }

  await repo.save(user);
  return ok(undefined);
}

async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription,
): Promise<Result<void, AppError>> {
  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;
  const user = await repo.findOne({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!user) {
    const userId = subscription.metadata?.userId;
    if (!userId) {
      return ok(undefined);
    }
    const userResult = await findUserById(repo, userId);
    if (userResult.isErr()) {
      return ok(undefined);
    }
    await applySubscriptionToUser(userResult.value, subscription);
    await repo.save(userResult.value);
    return ok(undefined);
  }

  await applySubscriptionToUser(user, subscription);
  await repo.save(user);
  return ok(undefined);
}

async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription,
): Promise<Result<void, AppError>> {
  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;
  const user = await repo.findOne({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!user) {
    return ok(undefined);
  }

  user.subscriptionStatus = "canceled";
  user.stripeSubscriptionId = null;
  await repo.save(user);
  return ok(undefined);
}

async function handleInvoicePaymentFailed(
  invoice: Stripe.Invoice,
): Promise<Result<void, AppError>> {
  const subscriptionId =
    typeof invoice.subscription === "string" ? invoice.subscription : null;

  if (!subscriptionId) {
    return ok(undefined);
  }

  const repoResult = getUserRepo();
  if (repoResult.isErr()) {
    return err(repoResult.error);
  }

  const repo = repoResult.value;
  const user = await repo.findOne({
    where: { stripeSubscriptionId: subscriptionId },
  });

  if (!user) {
    return ok(undefined);
  }

  user.subscriptionStatus = "past_due";
  await repo.save(user);
  return ok(undefined);
}

async function dispatchWebhookEvent(
  event: Stripe.Event,
): Promise<Result<void, AppError>> {
  switch (event.type) {
    case "checkout.session.completed":
      return handleCheckoutSessionCompleted(
        event.data.object as Stripe.Checkout.Session,
      );
    case "customer.subscription.updated":
      return handleSubscriptionUpdated(
        event.data.object as Stripe.Subscription,
      );
    case "customer.subscription.deleted":
      return handleSubscriptionDeleted(
        event.data.object as Stripe.Subscription,
      );
    case "invoice.payment_failed":
      return handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
    default:
      return ok(undefined);
  }
}

export async function handleStripeWebhook(
  rawBody: Buffer,
  signature: string | undefined,
): Promise<Result<void, AppError>> {
  if (!signature) {
    return err(
      appError("Missing stripe-signature header", 400, "VALIDATION_ERROR"),
    );
  }

  const eventResult = constructWebhookEvent(rawBody, signature);
  if (eventResult.isErr()) {
    return err(eventResult.error);
  }

  const event = eventResult.value;

  if (await isEventProcessed(event.id)) {
    return ok(undefined);
  }

  const dispatchResult = await dispatchWebhookEvent(event);
  if (dispatchResult.isErr()) {
    return err(dispatchResult.error);
  }

  return markEventProcessed(event.id, event.type);
}
