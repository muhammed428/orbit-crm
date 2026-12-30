import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { taskBucket } from "@/lib/dates";
import { apiFetch, errorMessage } from "@/lib/http";
import type { Task, TaskCounts, TaskFilter, TaskType } from "@/lib/types";
import type { AsyncStatus } from "./contactsSlice";

export interface TaskInput {
  title: string;
  type: TaskType;
  dueDate: string;
  relatedContactId: string | null;
  relatedDealId: string | null;
  ownerId: string;
}

export interface TasksState {
  items: Task[];
  counts: TaskCounts;
  status: AsyncStatus;
  error: string | null;
  requestId: string | null;
  saving: boolean;
}

const emptyCounts: TaskCounts = { all: 0, today: 0, overdue: 0, upcoming: 0, completed: 0 };

const initialState: TasksState = {
  items: [],
  counts: emptyCounts,
  status: "idle",
  error: null,
  requestId: null,
  saving: false,
};

export const fetchTasks = createAsyncThunk<
  { tasks: Task[]; counts: TaskCounts },
  { filter: TaskFilter; contactId?: string; dealId?: string },
  { rejectValue: string }
>("tasks/fetch", async (args, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams({ filter: args.filter });
    if (args.contactId) params.set("contactId", args.contactId);
    if (args.dealId) params.set("dealId", args.dealId);
    return await apiFetch<{ tasks: Task[]; counts: TaskCounts }>(`/api/tasks?${params.toString()}`);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const createTask = createAsyncThunk<Task, TaskInput, { rejectValue: string }>(
  "tasks/create",
  async (input, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ task: Task }>("/api/tasks", {
        method: "POST",
        body: JSON.stringify(input),
      });
      return data.task;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const updateTask = createAsyncThunk<Task, { id: string; input: Partial<TaskInput> }, { rejectValue: string }>(
  "tasks/update",
  async ({ id, input }, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ task: Task }>(`/api/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      });
      return data.task;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const toggleTask = createAsyncThunk<
  { task: Task; counts: TaskCounts },
  { id: string; completed: boolean },
  { state: { tasks: TasksState }; rejectValue: string }
>("tasks/toggle", async ({ id, completed }, { dispatch, getState, rejectWithValue }) => {
  const previous = getState().tasks.items.find((t) => t.id === id);
  if (!previous) return rejectWithValue("Task not found.");
  const previousCounts = getState().tasks.counts;

  const optimistic: Task = {
    ...previous,
    completed,
    completedAt: completed ? new Date().toISOString() : undefined,
  };
  dispatch(taskOptimistic(optimistic));

  try {
    const data = await apiFetch<{ task: Task; counts: TaskCounts }>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ completed }),
    });
    dispatch(taskSynced(data));
    return data;
  } catch (error) {
    dispatch(taskRollback({ task: previous, counts: previousCounts }));
    return rejectWithValue(errorMessage(error));
  }
});

export const deleteTask = createAsyncThunk<{ id: string; counts: TaskCounts }, string, { rejectValue: string }>(
  "tasks/delete",
  async (id, { rejectWithValue }) => {
    try {
      const data = await apiFetch<{ counts: TaskCounts }>(`/api/tasks/${id}`, { method: "DELETE" });
      return { id, counts: data.counts };
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

function moveCount(counts: TaskCounts, from: keyof TaskCounts, to: keyof TaskCounts) {
  if (from === to) return;
  counts[from] = Math.max(0, counts[from] - 1);
  counts[to] += 1;
}

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    taskOptimistic(state, action: PayloadAction<Task>) {
      const index = state.items.findIndex((t) => t.id === action.payload.id);
      if (index === -1) return;
      const previous = state.items[index];
      state.items[index] = action.payload;
      moveCount(state.counts, taskBucket(previous), taskBucket(action.payload));
    },
    taskSynced(state, action: PayloadAction<{ task: Task; counts: TaskCounts }>) {
      const index = state.items.findIndex((t) => t.id === action.payload.task.id);
      if (index !== -1) state.items[index] = action.payload.task;
      state.counts = action.payload.counts;
    },
    taskRollback(state, action: PayloadAction<{ task: Task; counts: TaskCounts }>) {
      const index = state.items.findIndex((t) => t.id === action.payload.task.id);
      if (index !== -1) state.items[index] = action.payload.task;
      state.counts = action.payload.counts;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = "succeeded";
        state.items = action.payload.tasks;
        state.counts = action.payload.counts;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = "failed";
        state.error = action.payload ?? "Could not load tasks.";
      })
      .addCase(createTask.pending, (state) => {
        state.saving = true;
      })
      .addCase(createTask.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createTask.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateTask.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.saving = false;
        const index = state.items.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateTask.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload.id);
        state.counts = action.payload.counts;
      })
      .addCase(toggleTask.fulfilled, (state) => {
        state.saving = false;
      });
  },
});

export const { taskOptimistic, taskSynced, taskRollback } = tasksSlice.actions;
export default tasksSlice.reducer;
