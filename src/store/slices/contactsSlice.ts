import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiFetch, errorMessage } from "@/lib/http";
import type { ActivityWithActor, Contact, Deal, Task } from "@/lib/types";

export interface ContactInput {
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  tags: string[];
  ownerId: string;
  notes: string;
}

export interface ContactDetail {
  contact: Contact;
  deals: Deal[];
  tasks: Task[];
  activity: ActivityWithActor[];
}

export type AsyncStatus = "idle" | "loading" | "succeeded" | "failed";

export interface ContactsState {
  items: Contact[];
  tags: string[];
  listStatus: AsyncStatus;
  listError: string | null;
  listRequestId: string | null;
  detail: ContactDetail | null;
  detailStatus: AsyncStatus;
  detailError: string | null;
  detailRequestId: string | null;
  saving: boolean;
}

const initialState: ContactsState = {
  items: [],
  tags: [],
  listStatus: "idle",
  listError: null,
  listRequestId: null,
  detail: null,
  detailStatus: "idle",
  detailError: null,
  detailRequestId: null,
  saving: false,
};

export const fetchContacts = createAsyncThunk<
  { contacts: Contact[]; tags: string[] },
  { q?: string; tag?: string },
  { rejectValue: string }
>("contacts/fetch", async (args, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams();
    if (args.q) params.set("q", args.q);
    if (args.tag) params.set("tag", args.tag);
    const query = params.toString();
    return await apiFetch<{ contacts: Contact[]; tags: string[] }>(`/api/contacts${query ? `?${query}` : ""}`);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const fetchContactDetail = createAsyncThunk<ContactDetail, string, { rejectValue: string }>(
  "contacts/fetchDetail",
  async (id, { rejectWithValue }) => {
    try {
      return await apiFetch<ContactDetail>(`/api/contacts/${id}`);
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const createContact = createAsyncThunk<Contact, ContactInput, { rejectValue: string }>(
  "contacts/create",
  async (input, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ contact: Contact }>("/api/contacts", {
        method: "POST",
        body: JSON.stringify(input),
      });
      return data.contact;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const updateContact = createAsyncThunk<
  Contact,
  { id: string; input: ContactInput },
  { rejectValue: string }
>("contacts/update", async ({ id, input }, { rejectWithValue }) => {
  try {
    const data = await apiFetch<{ contact: Contact }>(`/api/contacts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
    return data.contact;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const deleteContact = createAsyncThunk<string, string, { rejectValue: string }>(
  "contacts/delete",
  async (id, { rejectWithValue }) => {
    try {
      await apiFetch<{ ok: boolean }>(`/api/contacts/${id}`, { method: "DELETE" });
      return id;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

/** Toggle a task from inside the contact detail drawer. */
export const toggleContactTask = createAsyncThunk<
  Task,
  { id: string; completed: boolean },
  { rejectValue: string }
>("contacts/toggleTask", async ({ id, completed }, { rejectWithValue }) => {
  try {
    const data = await apiFetch<{ task: Task }>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ completed }),
    });
    return data.task;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

const contactsSlice = createSlice({
  name: "contacts",
  initialState,
  reducers: {
    clearContactDetail(state) {
      state.detail = null;
      state.detailStatus = "idle";
      state.detailError = null;
    },
    contactDetailTaskPatched(state, action: { payload: Task; type: string }) {
      if (state.detail) {
        const index = state.detail.tasks.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) state.detail.tasks[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContacts.pending, (state, action) => {
        state.listStatus = "loading";
        state.listError = null;
        state.listRequestId = action.meta.requestId;
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.listRequestId) return;
        state.listStatus = "succeeded";
        state.items = action.payload.contacts;
        state.tags = action.payload.tags;
        state.listError = null;
      })
      .addCase(fetchContacts.rejected, (state, action) => {
        if (action.meta.requestId !== state.listRequestId) return;
        state.listStatus = "failed";
        state.listError = action.payload ?? "Could not load contacts.";
      })
      .addCase(fetchContactDetail.pending, (state, action) => {
        state.detailStatus = "loading";
        state.detailError = null;
        state.detail = null;
        state.detailRequestId = action.meta.requestId;
      })
      .addCase(fetchContactDetail.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.detailRequestId) return;
        state.detailStatus = "succeeded";
        state.detail = action.payload;
      })
      .addCase(fetchContactDetail.rejected, (state, action) => {
        if (action.meta.requestId !== state.detailRequestId) return;
        state.detailStatus = "failed";
        state.detailError = action.payload ?? "Could not load this contact.";
      })
      .addCase(createContact.pending, (state) => {
        state.saving = true;
      })
      .addCase(createContact.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createContact.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateContact.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateContact.fulfilled, (state, action) => {
        state.saving = false;
        const index = state.items.findIndex((c) => c.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
        if (state.detail && state.detail.contact.id === action.payload.id) {
          state.detail.contact = action.payload;
        }
      })
      .addCase(updateContact.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteContact.fulfilled, (state, action) => {
        state.items = state.items.filter((c) => c.id !== action.payload);
        if (state.detail?.contact.id === action.payload) {
          state.detail = null;
          state.detailStatus = "idle";
        }
      });
  },
});

export const { clearContactDetail, contactDetailTaskPatched } = contactsSlice.actions;
export default contactsSlice.reducer;
