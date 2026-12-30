import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "./slices/uiSlice";
import filtersReducer from "./slices/filtersSlice";
import sessionReducer from "./slices/sessionSlice";
import contactsReducer from "./slices/contactsSlice";
import leadsReducer from "./slices/leadsSlice";
import dealsReducer from "./slices/dealsSlice";
import tasksReducer from "./slices/tasksSlice";
import statsReducer from "./slices/statsSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      ui: uiReducer,
      filters: filtersReducer,
      session: sessionReducer,
      contacts: contactsReducer,
      leads: leadsReducer,
      deals: dealsReducer,
      tasks: tasksReducer,
      stats: statsReducer,
    },
    devTools: process.env.NODE_ENV !== "production",
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
