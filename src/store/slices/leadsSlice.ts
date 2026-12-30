import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { apiFetch, errorMessage } from "@/lib/http";
import type { Contact, Deal, Lead, LeadSource, LeadStatus } from "@/lib/types";
import type { AsyncStatus } from "./contactsSlice";

export interface LeadInput {
  name: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  score: number;
  value: number;
  ownerId: string;
  notes: string;
}

export interface LeadCounts {
  all: number;
  new: number;
  contacted: number;
  qualified: number;
  unqualified: number;
}

export interface LeadsState {
  items: Lead[];
  counts: LeadCounts;
  status: AsyncStatus;
  error: string | null;
  requestId: string | null;
}

const initialCounts: LeadCounts = { all: 0, new: 0, contacted: 0, qualified: 0, unqualified: 0 };

const initialState: LeadsState = {
  items: [],
  counts: initialCounts,
  status: "idle",
  error: null,
  requestId: null,
};

const COUNT_KEY: Record<LeadStatus, keyof Omit<LeadCounts, "all">> = {
  New: "new",
  Contacted: "contacted",
  Qualified: "qualified",
  Unqualified: "unqualified",
};

export const fetchLeads = createAsyncThunk<
  { leads: Lead[]; counts: LeadCounts },
  { q?: string; status?: LeadStatus | ""; source?: LeadSource | "" },
  { rejectValue: string }
>("leads/fetch", async (args, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams();
    if (args.q) params.set("q", args.q);
    if (args.status) params.set("status", args.status);
    if (args.source) params.set("source", args.source);
    const query = params.toString();
    return await apiFetch<{ leads: Lead[]; counts: LeadCounts }>(`/api/leads${query ? `?${query}` : ""}`);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const createLead = createAsyncThunk<Lead, LeadInput, { rejectValue: string }>(
  "leads/create",
  async (input, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ lead: Lead }>("/api/leads", {
        method: "POST",
        body: JSON.stringify(input),
      });
      return data.lead;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const updateLead = createAsyncThunk<Lead, { id: string; input: LeadInput }, { rejectValue: string }>(
  "leads/update",
  async ({ id, input }, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ lead: Lead }>(`/api/leads/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      });
      return data.lead;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const changeLeadStatus = createAsyncThunk<
  Lead,
  { id: string; status: LeadStatus },
  { state: { leads: LeadsState }; rejectValue: string }
>("leads/changeStatus", async ({ id, status }, { dispatch, getState, rejectWithValue }) => {
  const previous = getState().leads.items.find((l) => l.id === id)?.status;
  dispatch(leadStatusChanged({ id, status }));
  try {
    const data = await apiFetch<{ lead: Lead }>(`/api/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return data.lead;
  } catch (error) {
    if (previous) dispatch(leadStatusChanged({ id, status: previous }));
    return rejectWithValue(errorMessage(error));
  }
});

export const convertLead = createAsyncThunk<
  { lead: Lead; contact: Contact; deal: Deal },
  string,
  { rejectValue: string }
>("leads/convert", async (id, { rejectWithValue }) => {
  try {
    return await apiFetch<{ lead: Lead; contact: Contact; deal: Deal }>(`/api/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ convert: true }),
    });
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const deleteLead = createAsyncThunk<string, string, { rejectValue: string }>(
  "leads/delete",
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch<{ ok: boolean }>(`/api/leads/${id}`, { method: "DELETE" });
      return id;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

function adjustCounts(counts: LeadCounts, from: LeadStatus | null, to: LeadStatus | null) {
  if (from && from !== to) counts[COUNT_KEY[from]] = Math.max(0, counts[COUNT_KEY[from]] - 1);
  if (to && from !== to) counts[COUNT_KEY[to]] += 1;
}

const leadsSlice = createSlice({
  name: "leads",
  initialState,
  reducers: {
    leadStatusChanged(state, action: PayloadAction<{ id: string; status: LeadStatus }>) {
      const lead = state.items.find((l) => l.id === action.payload.id);
      if (!lead || lead.status === action.payload.status) return;
      const previous = lead.status;
      lead.status = action.payload.status;
      adjustCounts(state.counts, previous, action.payload.status);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeads.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchLeads.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = "succeeded";
        state.items = action.payload.leads;
        state.counts = action.payload.counts;
      })
      .addCase(fetchLeads.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = "failed";
        state.error = action.payload ?? "Could not load leads.";
      })
      .addCase(changeLeadStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex((l) => l.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateLead.fulfilled, (state, action) => {
        const index = state.items.findIndex((l) => l.id === action.payload.id);
        if (index !== -1) {
          adjustCounts(state.counts, state.items[index].status, action.payload.status);
          state.items[index] = action.payload;
        }
      })
      .addCase(convertLead.fulfilled, (state, action) => {
        const index = state.items.findIndex((l) => l.id === action.payload.lead.id);
        if (index !== -1) {
          adjustCounts(state.counts, state.items[index].status, action.payload.lead.status);
          state.items[index] = action.payload.lead;
        }
      })
      .addCase(deleteLead.fulfilled, (state, action) => {
        const index = state.items.findIndex((l) => l.id === action.payload);
        if (index !== -1) {
          const [removed] = state.items.splice(index, 1);
          state.counts.all = Math.max(0, state.counts.all - 1);
          state.counts[COUNT_KEY[removed.status]] = Math.max(0, state.counts[COUNT_KEY[removed.status]] - 1);
        }
      });
  },
});

export const { leadStatusChanged } = leadsSlice.actions;
export default leadsSlice.reducer;
