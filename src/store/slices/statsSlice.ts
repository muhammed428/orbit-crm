import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch, errorMessage } from "@/lib/http";
import type { Stats } from "@/lib/types";
import type { AsyncStatus } from "./contactsSlice";

export interface StatsState {
  data: Stats | null;
  status: AsyncStatus;
  error: string | null;
}

const initialState: StatsState = {
  data: null,
  status: "idle",
  error: null,
};

export const fetchStats = createAsyncThunk<Stats, void, { rejectValue: string }>(
  "stats/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ stats: Stats }>("/api/stats");
      return data.stats;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

const statsSlice = createSlice({
  name: "stats",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
        state.error = null;
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Could not load dashboard metrics.";
      });
  },
});

export default statsSlice.reducer;
