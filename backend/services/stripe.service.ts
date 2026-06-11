import Stripe from "stripe";
import { Repository } from "typeorm";
import { config } from "../config/config";
import { User } from "../modules/user/user.entity";
import { appError } from "../utils/appError";
import { AppError } from "../types/appError.types";
import { Result, ok, err } from "neverthrow";

let stripeClient: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripeClient) {
    stripeClient = new Stripe(config.stripe.secretKey);
  }
  return stripeClient;
}

function stripeError(message: string): AppError {
  return appError(message, 502, "STRIPE_ERROR");
}

export async function getOrCreateCustomer(
  user: User,
  repo: Repository<User>,
): Promise<Result<string, AppError>> {
  if (user.stripeCustomerId) {
    return ok(user.stripeCustomerId);
  }

  try {
    const stripe = getStripe();
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name,
      metadata: { userId: user.id },
    });

    user.stripeCustomerId = customer.id;
    await repo.save(user);

    return ok(customer.id);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(stripeError(`Failed to create Stripe customer: ${message}`));
  }
}

export async function createCheckoutSession(
  user: User,
  customerId: string,
  priceId: string,
  planId: string,
): Promise<Result<string, AppError>> {
  try {
    const stripe = getStripe();
    const successUrl = config.stripe.successUrl.includes("{CHECKOUT_SESSION_ID}")
      ? config.stripe.successUrl
      : `${config.stripe.successUrl}${config.stripe.successUrl.includes("?") ? "&" : "?"}session_id={CHECKOUT_SESSION_ID}`;

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      success_url: successUrl,
      cancel_url: config.stripe.cancelUrl,
      client_reference_id: user.id,
      metadata: {
        userId: user.id,
        planId,
      },
    });

    if (!session.url) {
      return err(stripeError("Stripe did not return a checkout URL"));
    }

    return ok(session.url);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(stripeError(`Failed to create checkout session: ${message}`));
  }
}

export function constructWebhookEvent(
  rawBody: Buffer,
  signature: string,
): Result<Stripe.Event, AppError> {
  try {
    const stripe = getStripe();
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      config.stripe.webhookSecret,
    );
    return ok(event);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(appError(`Webhook signature verification failed: ${message}`, 400, "VALIDATION_ERROR"));
  }
}

export async function retrieveCheckoutSession(
  sessionId: string,
): Promise<Result<Stripe.Checkout.Session, AppError>> {
  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription"],
    });
    return ok(session);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(stripeError(`Failed to retrieve checkout session: ${message}`));
  }
}

export async function retrieveSubscription(
  subscriptionId: string,
): Promise<Result<Stripe.Subscription, AppError>> {
  try {
    const stripe = getStripe();
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    return ok(subscription);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return err(stripeError(`Failed to retrieve subscription: ${message}`));
  }
}
