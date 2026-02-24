import { configureStore } from "@reduxjs/toolkit";
import { authApi  } from "./apis";
import { userAuthReducer } from "./userAuthSlice";
import locationApi from "./apis/locationApi";
import departmentApi from "./apis/departmentApi";
import issueCategoryApi from "./apis/issueCategoryApi";
import technicianApi from "./apis/technicianApi";
import userApi from "./apis/userApi";
import issueApi from "./apis/issueApi";
import { ratingApi } from "./apis/ratingApi";
// ❌ ลบ import issueUpdateApi ออกได้เลย (ถ้าไม่ได้ใช้ type จากมันในนี้)
// import { issueUpdateApi } from "./apis/issueUpdateApi"; 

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
    [ratingApi.reducerPath]: ratingApi.reducer,
    // ❌ ลบบรรทัดนี้ออกครับ
    // [issueUpdateApi.reducerPath]: issueUpdateApi.reducer, 
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
        .concat(authApi.middleware)
        .concat(locationApi.middleware)
        .concat(departmentApi.middleware)
        .concat(issueCategoryApi.middleware)
        .concat(technicianApi.middleware)
        .concat(userApi.middleware)
        .concat(issueApi.middleware)
        .concat(ratingApi.middleware)
        // ❌ ลบบรรทัดนี้ออกครับ
        // .concat(issueUpdateApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export default store;