import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import { apiResponse } from "../../interfaces";
import AsyncStorage from "@react-native-async-storage/async-storage";

const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl: baseUrlAPI,
    // ✅ สำคัญ: ส่วนนี้จะแนบ Token ไปให้ Backend อัตโนมัติ
    prepareHeaders: async (headers) => {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Users"],

  endpoints: (builder) => ({
    // ✅ Endpoint ดึง User ทั้งหมด
    getUsers: builder.query<apiResponse, void>({
      query: () => ({
        url: "auth/users", // ⚠️ ตรวจสอบ URL นี้กับ Backend ของคุณ (เช่น api/auth/users หรือ api/user)
        method: "GET",
      }),
      providesTags: ["Users"],
    }),
  }),
});

export const { useGetUsersQuery } = userApi;
export default userApi;