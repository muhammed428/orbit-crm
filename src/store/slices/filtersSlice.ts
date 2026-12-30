import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { LeadSource, LeadStatus, TaskFilter } from "@/lib/types";

export interface FiltersState {
  contacts: { q: string; tag: string };
  leads: { q: string; status: LeadStatus | ""; source: LeadSource | "" };
  deals: { q: string };
  tasks: { q: string; filter: TaskFilter };
}

const initialState: FiltersState = {
  contacts: { q: "", tag: "" },
  leads: { q: "", status: "", source: "" },
  deals: { q: "" },
  tasks: { q: "", filter: "all" },
};

const filtersSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setContactFilters(state, action: PayloadAction<Partial<FiltersState["contacts"]>>) {
      Object.assign(state.contacts, action.payload);
    },
    setLeadFilters(state, action: PayloadAction<Partial<FiltersState["leads"]>>) {
      Object.assign(state.leads, action.payload);
    },
    setDealFilters(state, action: PayloadAction<Partial<FiltersState["deals"]>>) {
      Object.assign(state.deals, action.payload);
    },
    setTaskFilters(state, action: PayloadAction<Partial<FiltersState["tasks"]>>) {
      Object.assign(state.tasks, action.payload);
    },
  },
});

export const { setContactFilters, setLeadFilters, setDealFilters, setTaskFilters } = filtersSlice.actions;
export default filtersSlice.reducer;
