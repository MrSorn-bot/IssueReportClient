import { configureStore } from "@reduxjs/toolkit";
import { authApi  } from "./apis";
import { userAuthReducer } from "./userAuthSlice";
import locationApi from "./apis/locationApi";
import departmentApi from "./apis/departmentApi";
import issueCategoryApi from "./apis/issueCategoryApi";
import technicianApi from "./apis/technicianApi";
import userApi from "./apis/userApi";
import issueApi from "./apis/issueApi";

const store = configureStore({
  reducer: {
    userAuthStore: userAuthReducer,
    [authApi.reducerPath]: authApi.reducer,
    [locationApi.reducerPath]: locationApi.reducer,
    [departmentApi.reducerPath]: departmentApi.reducer,
    [issueCategoryApi.reducerPath]: issueCategoryApi.reducer,
    [technicianApi.reducerPath]: technicianApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [issueApi.reducerPath]: issueApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
        .concat(authApi.middleware)
        .concat(locationApi.middleware)
        .concat(departmentApi.middleware)
        .concat(issueCategoryApi.middleware)
        .concat(technicianApi.middleware)
        .concat(userApi.middleware)
        .concat(issueApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export default store;
