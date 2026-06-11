import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { apiFetch, getErrorMessage } from "../../services/api";
import type { PublicUser } from "../../types/api";

type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

type AuthState = {
  user: PublicUser | null;
  pendingEmail: string | null;
  status: RequestStatus;
  error: string | null;
  message: string | null;
};

const initialState: AuthState = {
  user: null,
  pendingEmail: null,
  status: "idle",
  error: null,
  message: null,
};

export const signup = createAsyncThunk(
  "auth/signup",
  async (
    input: { name: string; email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await apiFetch<{ message: string; user: PublicUser }>(
        "/users/signup",
        { method: "POST", body: JSON.stringify(input) },
      );
      return { email: input.email, message: res.message };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const verifySignupOtp = createAsyncThunk(
  "auth/verifySignupOtp",
  async (
    input: { email: string; otp: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await apiFetch<{ message: string; user: PublicUser }>(
        "/users/verify-otp",
        { method: "POST", body: JSON.stringify(input) },
      );
      return res.message;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const resendSignupOtp = createAsyncThunk(
  "auth/resendSignupOtp",
  async (email: string, { rejectWithValue }) => {
    try {
      const res = await apiFetch<{ message: string }>("/users/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      return res.message;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async (
    input: { email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await apiFetch<{ message: string; user: PublicUser }>(
        "/users/login",
        { method: "POST", body: JSON.stringify(input) },
      );
      return { email: input.email, message: res.message };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const verifyLoginOtp = createAsyncThunk(
  "auth/verifyLoginOtp",
  async (
    input: { email: string; otp: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await apiFetch<{ message: string; user: PublicUser }>(
        "/users/verify-login-otp",
        { method: "POST", body: JSON.stringify(input) },
      );
      return res.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const resendLoginOtp = createAsyncThunk(
  "auth/resendLoginOtp",
  async (email: string, { rejectWithValue }) => {
    try {
      const res = await apiFetch<{ message: string }>(
        "/users/resend-login-otp",
        { method: "POST", body: JSON.stringify({ email }) },
      );
      return res.message;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const refreshSession = createAsyncThunk(
  "auth/refreshSession",
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiFetch<{ user: PublicUser | null }>("/users/refresh", {
        method: "POST",
      });
      return res.user;
    } catch {
      return rejectWithValue(null);
    }
  },
);

export const fetchMe = createAsyncThunk(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiFetch<{ user: PublicUser | null }>("/users/me");
      return res.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.pendingEmail = null;
      state.status = "idle";
      state.error = null;
      state.message = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    clearAuthMessage(state) {
      state.message = null;
    },
    setPendingEmail(state, action: PayloadAction<string>) {
      state.pendingEmail = action.payload;
    },
  },
  extraReducers: (builder) => {
    const setLoading = (state: AuthState) => {
      state.status = "loading";
      state.error = null;
    };
    const setFailed = (state: AuthState, message: string) => {
      state.status = "failed";
      state.error = message;
    };

    builder
      .addCase(signup.pending, setLoading)
      .addCase(signup.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.pendingEmail = action.payload.email;
        state.message = action.payload.message;
      })
      .addCase(signup.rejected, (state, action) => {
        setFailed(state, action.payload as string);
      })

      .addCase(verifySignupOtp.pending, setLoading)
      .addCase(verifySignupOtp.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.message = action.payload;
        state.pendingEmail = null;
      })
      .addCase(verifySignupOtp.rejected, (state, action) => {
        setFailed(state, action.payload as string);
      })

      .addCase(resendSignupOtp.pending, setLoading)
      .addCase(resendSignupOtp.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.message = action.payload;
      })
      .addCase(resendSignupOtp.rejected, (state, action) => {
        setFailed(state, action.payload as string);
      })

      .addCase(login.pending, setLoading)
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.pendingEmail = action.payload.email;
        state.message = action.payload.message;
      })
      .addCase(login.rejected, (state, action) => {
        setFailed(state, action.payload as string);
      })

      .addCase(verifyLoginOtp.pending, setLoading)
      .addCase(verifyLoginOtp.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.pendingEmail = null;
        state.message = "Login successful.";
      })
      .addCase(verifyLoginOtp.rejected, (state, action) => {
        setFailed(state, action.payload as string);
      })

      .addCase(resendLoginOtp.pending, setLoading)
      .addCase(resendLoginOtp.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.message = action.payload;
      })
      .addCase(resendLoginOtp.rejected, (state, action) => {
        setFailed(state, action.payload as string);
      })

      .addCase(refreshSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload;
        }
        state.status = action.payload ? "succeeded" : "idle";
      })
      .addCase(refreshSession.rejected, (state) => {
        state.status = "idle";
      })

      .addCase(fetchMe.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.status = "idle";
      });
  },
});

export const { logout, clearAuthError, clearAuthMessage, setPendingEmail } =
  authSlice.actions;
export default authSlice.reducer;
