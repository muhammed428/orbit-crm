import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { apiFetch, errorMessage } from "@/lib/http";
import { DEAL_STAGES, STAGE_PROBABILITY, type Deal, type DealStage } from "@/lib/types";
import type { AsyncStatus } from "./contactsSlice";

export interface DealInput {
  title: string;
  company: string;
  contactId: string | null;
  value: number;
  stage: DealStage;
  probability: number;
  expectedCloseDate: string;
  ownerId: string;
  lostReason?: string;
}

export interface DealsState {
  items: Deal[];
  status: AsyncStatus;
  error: string | null;
  requestId: string | null;
  saving: boolean;
}

const initialState: DealsState = {
  items: [],
  status: "idle",
  error: null,
  requestId: null,
  saving: false,
};

export const fetchDeals = createAsyncThunk<Deal[], { q?: string; stage?: DealStage | "" }, { rejectValue: string }>(
  "deals/fetch",
  async (args, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (args.q) params.set("q", args.q);
      if (args.stage) params.set("stage", args.stage);
      const query = params.toString();
      const data = await apiFetch<{ deals: Deal[] }>(`/api/deals${query ? `?${query}` : ""}`);
      return data.deals;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const createDeal = createAsyncThunk<Deal, DealInput, { rejectValue: string }>(
  "deals/create",
  async (input, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ deal: Deal }>("/api/deals", {
        method: "POST",
        body: JSON.stringify(input),
      });
      return data.deal;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const updateDeal = createAsyncThunk<Deal, { id: string; input: Partial<DealInput> }, { rejectValue: string }>(
  "deals/update",
  async ({ id, input }, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ deal: Deal }>(`/api/deals/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      });
      return data.deal;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

function optimisticStage(deal: Deal, stage: DealStage): Deal {
  return {
    ...deal,
    stage,
    probability: STAGE_PROBABILITY[stage],
    closedAt: stage === "Won" || stage === "Lost" ? new Date().toISOString() : undefined,
    lostReason: stage === "Lost" ? deal.lostReason : undefined,
  };
}

export const changeDealStage = createAsyncThunk<
  Deal,
  { id: string; stage: DealStage },
  { state: { deals: DealsState }; rejectValue: string }
>("deals/changeStage", async ({ id, stage }, { dispatch, getState, rejectWithValue }) => {
  const previous = getState().deals.items.find((d) => d.id === id);
  if (!previous) return rejectWithValue("Deal not found.");
  if (previous.stage === stage) return previous;

  // Optimistic move — rolled back below if the API rejects it.
  dispatch(dealStageOptimistic({ id, stage }));
  try {
    const data = await apiFetch<{ deal: Deal }>(`/api/deals/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ stage }),
    });
    dispatch(dealReplaced(data.deal));
    return data.deal;
  } catch (error) {
    dispatch(dealReplaced(previous));
    return rejectWithValue(errorMessage(error));
  }
});

export const deleteDeal = createAsyncThunk<string, string, { rejectValue: string }>(
  "deals/delete",
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch<{ ok: boolean }>(`/api/deals/${id}`, { method: "DELETE" });
      return id;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

const dealsSlice = createSlice({
  name: "deals",
  initialState,
  reducers: {
    dealStageOptimistic(state, action: PayloadAction<{ id: string; stage: DealStage }>) {
      const index = state.items.findIndex((d) => d.id === action.payload.id);
      if (index === -1) return;
      state.items[index] = optimisticStage(state.items[index], action.payload.stage);
    },
    dealReplaced(state, action: PayloadAction<Deal>) {
      const index = state.items.findIndex((d) => d.id === action.payload.id);
      if (index !== -1) state.items[index] = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeals.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchDeals.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchDeals.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = "failed";
        state.error = action.payload ?? "Could not load deals.";
      })
      .addCase(createDeal.pending, (state) => {
        state.saving = true;
      })
      .addCase(createDeal.fulfilled, (state, action) => {
        state.saving = false;
        if (!state.items.some((d) => d.id === action.payload.id)) state.items.unshift(action.payload);
      })
      .addCase(createDeal.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateDeal.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateDeal.fulfilled, (state, action) => {
        state.saving = false;
        const index = state.items.findIndex((d) => d.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateDeal.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteDeal.fulfilled, (state, action) => {
        state.items = state.items.filter((d) => d.id !== action.payload);
      });
  },
});

export const { dealStageOptimistic, dealReplaced } = dealsSlice.actions;
export { DEAL_STAGES };
export default dealsSlice.reducer;
