import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ToastTone = "success" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  description?: string;
  tone: ToastTone;
}

export interface UiState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  commandOpen: boolean;
  toasts: Toast[];
}

const initialState: UiState = {
  sidebarCollapsed: false,
  mobileNavOpen: false,
  commandOpen: false,
  toasts: [],
};

interface ToastInput {
  message: string;
  description?: string;
  tone?: ToastTone;
}

let toastCounter = 0;

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },
    openMobileNav(state) {
      state.mobileNavOpen = true;
    },
    closeMobileNav(state) {
      state.mobileNavOpen = false;
    },
    setCommandOpen(state, action: PayloadAction<boolean>) {
      state.commandOpen = action.payload;
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    addToast: {
      reducer(state, action: PayloadAction<Toast>) {
        state.toasts.push(action.payload);
        if (state.toasts.length > 4) state.toasts.shift();
      },
      prepare(input: ToastInput) {
        toastCounter += 1;
        return {
          payload: {
            id: `toast-${Date.now()}-${toastCounter}`,
            message: input.message,
            description: input.description,
            tone: input.tone ?? "success",
          },
        };
      },
    },
  },
});

export const {
  toggleSidebar,
  setSidebarCollapsed,
  openMobileNav,
  closeMobileNav,
  setCommandOpen,
  dismissToast,
  addToast,
} = uiSlice.actions;
export default uiSlice.reducer;
