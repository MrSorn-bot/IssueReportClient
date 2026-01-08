import { configureStore } from "@reduxjs/toolkit";
import { authApi  } from "./apis";
import { userAuthReducer } from "./userAuthSlice";
import locationApi from "./apis/locationApi";

const store = configureStore({
  reducer: {
    userAuthStore: userAuthReducer,
    [authApi.reducerPath]: authApi.reducer,
    [locationApi.reducerPath]: locationApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
        .concat(authApi.middleware)
        .concat(locationApi.middleware)
});

export type RootState = ReturnType<typeof store.getState>;

export default store;
