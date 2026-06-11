import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch, getErrorMessage } from "../../services/api";
import type { Plan, SubscriptionStatus } from "../../types/api";

type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

type SubscriptionState = {
  plans: Plan[];
  subscription: SubscriptionStatus | null;
  status: RequestStatus;
  checkoutLoading: boolean;
  error: string | null;
};

const initialState: SubscriptionState = {
  plans: [],
  subscription: null,
  status: "idle",
  checkoutLoading: false,
  error: null,
};

export const fetchPlans = createAsyncThunk(
  "subscription/fetchPlans",
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiFetch<{ plans: Plan[] }>("/subscriptions/plans");
      return res.plans;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const confirmCheckout = createAsyncThunk(
  "subscription/confirmCheckout",
  async (sessionId: string, { rejectWithValue }) => {
    try {
      return await apiFetch<SubscriptionStatus>("/subscriptions/confirm", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      });
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const fetchSubscriptionStatus = createAsyncThunk(
  "subscription/fetchSubscriptionStatus",
  async (_, { rejectWithValue }) => {
    try {
      return await apiFetch<SubscriptionStatus>("/subscriptions/status");
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const startCheckout = createAsyncThunk(
  "subscription/startCheckout",
  async (planId: string, { rejectWithValue }) => {
    try {
      const res = await apiFetch<{ checkoutUrl: string }>(
        "/subscriptions/checkout",
        { method: "POST", body: JSON.stringify({ planId }) },
      );
      window.location.href = res.checkoutUrl;
      return res.checkoutUrl;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const subscriptionSlice = createSlice({
  name: "subscription",
  initialState,
  reducers: {
    clearSubscriptionError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlans.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.plans = action.payload;
      })
      .addCase(fetchPlans.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      .addCase(confirmCheckout.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(confirmCheckout.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.subscription = action.payload;
      })
      .addCase(confirmCheckout.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      .addCase(fetchSubscriptionStatus.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSubscriptionStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.subscription = action.payload;
      })
      .addCase(fetchSubscriptionStatus.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      .addCase(startCheckout.pending, (state) => {
        state.checkoutLoading = true;
        state.error = null;
      })
      .addCase(startCheckout.fulfilled, (state) => {
        state.checkoutLoading = false;
      })
      .addCase(startCheckout.rejected, (state, action) => {
        state.checkoutLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSubscriptionError } = subscriptionSlice.actions;
export default subscriptionSlice.reducer;
