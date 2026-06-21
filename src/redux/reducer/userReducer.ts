import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserReducerInitialState } from "../../types/reducer-types";
import { User } from "../../types/types";
import { clearStoredToken, storeToken } from "../../utils/auth";

const initialState: UserReducerInitialState = {
  user: null,
  token: null,
  loading: true,
  isSidebarOpen: false,
};

export const userReducer = createSlice({
  name: "userReducer",
  initialState,
  reducers: {
    userExist: (state, action: PayloadAction<User>) => {
      state.loading = false;
      state.user = action.payload;
    },
    authSuccess: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      storeToken(action.payload.token);
    },
    userNotExist: (state) => {
      state.loading = false;
      state.user = null;
      state.token = null;
      clearStoredToken();
    },
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.isSidebarOpen = action.payload;
    },
  },
});

export const {
  authSuccess,
  userExist,
  userNotExist,
  toggleSidebar,
  setSidebarOpen,
} = userReducer.actions;

