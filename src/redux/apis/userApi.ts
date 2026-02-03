import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import { registerDto, userUpdateDto } from "../../interfaces/dto/userDto"; // ✅ อย่าลืม import userUpdateDto มาด้วย
import { apiResponse } from "../../interfaces";
import AsyncStorage from "@react-native-async-storage/async-storage";

const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl: baseUrlAPI,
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
    // ==========================================
    // 1. GET ALL USERS (ดึงข้อมูลทั้งหมด)
    // ==========================================
    getUsers: builder.query<apiResponse, void>({
      query: () => ({
        url: "user", // ✅ แก้ให้ตรงกับ Controller: [Route("api/user")]
        method: "GET",
      }),
      providesTags: ["Users"],
    }),

    // ==========================================
    // 2. GET USER BY ID (ดึงตาม ID)
    // ==========================================
    getUserById: builder.query<apiResponse, string>({
      query: (id) => ({
        url: `user/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Users", id }],
    }),

    createUser: builder.mutation<apiResponse, registerDto>({
      query: (data) => ({
        url: "user", // POST api/user
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Users"], // โหลด list ใหม่หลังสร้างเสร็จ
    }),
    // ==========================================
    // 3. UPDATE USER (แก้ไขข้อมูล User)
    // ==========================================
    updateUser: builder.mutation<apiResponse, userUpdateDto>({
      query: (data) => ({
        url: `user/${data.id}`,
        method: "PUT",
        body: data,
      }),
      // ✅ เมื่อแก้ไขเสร็จ ให้โหลดข้อมูลใหม่ทั้ง List และ User คนนั้น
      invalidatesTags: (result, error, { id }) => [
        "Users",
        { type: "Users", id },
      ],
    }),

    // ==========================================
    // 4. DELETE USER (ลบ User)
    // ==========================================
    deleteUser: builder.mutation<apiResponse, string>({
      query: (id) => ({
        url: `user/${id}`,
        method: "DELETE",
      }),
      // ✅ เมื่อลบเสร็จ ให้โหลด List Users ใหม่ทันที
      invalidatesTags: ["Users"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useCreateUserMutation,
  useDeleteUserMutation,
} = userApi;

export default userApi;