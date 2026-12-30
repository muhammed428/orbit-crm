import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch, errorMessage } from "@/lib/http";
import type { SafeUser } from "@/lib/types";

export interface SessionState {
  user: SafeUser | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
  error: string | null;
}

const initialState: SessionState = {
  user: null,
  status: "idle",
  error: null,
};

export const fetchSession = createAsyncThunk<
  SafeUser,
  void,
  { rejectValue: { message: string; status: number } }
>("session/fetch", async (_, { rejectWithValue }) => {
  try {
    const data = await apiFetch<{ user: SafeUser }>("/api/auth/me");
    return data.user;
  } catch (error) {
    const status = (error as { status?: number }).status ?? 0;
    return rejectWithValue({ message: errorMessage(error), status });
  }
});

export const login = createAsyncThunk<
  SafeUser,
  { email: string; password: string },
  { rejectValue: { message: string; fields?: Record<string, string> } }
>("session/login", async (credentials, { rejectWithValue }) => {
  try {
    const data = await apiFetch<{ user: SafeUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    return data.user;
  } catch (error) {
    const e = error as { message?: string; fields?: Record<string, string> };
    return rejectWithValue({ message: errorMessage(error), fields: e.fields });
  }
});

export const logout = createAsyncThunk("session/logout", async () => {
  try {
    await apiFetch<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
  } catch {
    // Even if the network call fails, clear the local session so the user is not trapped.
  }
});

const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    sessionCleared(state) {
      state.user = null;
      state.status = "unauthenticated";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSession.pending, (state) => {
        if (state.status === "idle") state.status = "loading";
      })
      .addCase(fetchSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
        state.error = null;
      })
      .addCase(fetchSession.rejected, (state) => {
        state.user = null;
        state.status = "unauthenticated";
      })
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "unauthenticated";
        state.error = action.payload?.message ?? "Unable to sign in.";
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.status = "unauthenticated";
        state.error = null;
      })
      .addCase(logout.rejected, (state) => {
        state.user = null;
        state.status = "unauthenticated";
        state.error = null;
      });
  },
});

export const { sessionCleared } = sessionSlice.actions;
export default sessionSlice.reducer;
