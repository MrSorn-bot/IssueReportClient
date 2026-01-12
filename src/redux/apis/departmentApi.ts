import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import { apiResponse } from "../../interfaces";
import { DepartmentCreateDto } from "../../interfaces/dto/DepartmentDto/departmentCreateDto";
import { DepartmentUpdateDto } from "../../interfaces/dto/DepartmentDto/DepartmentUpdateDto";
import AsyncStorage from "@react-native-async-storage/async-storage";

const departmentApi = createApi({
  reducerPath: "departmentApi",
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
  tagTypes: ["Departments"],

  endpoints: (builder) => ({
    // 1. GET ALL (รวมที่ถูกลบ/ปิดใช้งานด้วย)
    getDepartments: builder.query<apiResponse, void>({
      query: () => ({
        url: "Department",
        method: "GET",
      }),
      providesTags: ["Departments"],
    }),

    // ✅ 1.5 GET ALL ACTIVE (เฉพาะที่ใช้งานอยู่ - สำหรับ Dropdown)
    getActiveDepartments: builder.query<apiResponse, void>({
      query: () => ({
        url: "Department/active",
        method: "GET",
      }),
      providesTags: ["Departments"],
    }),

    // 2. GET BY ID
    getDepartmentById: builder.query<apiResponse, number>({
      query: (id) => ({
        url: `Department/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Departments", id }],
    }),

    // 3. CREATE
    createDepartment: builder.mutation<apiResponse, DepartmentCreateDto>({
      query: (data) => ({
        url: "Department",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Departments"],
    }),

    // 4. UPDATE
    updateDepartment: builder.mutation<apiResponse, DepartmentUpdateDto>({
      query: (data) => ({
        url: "Department",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Departments"],
    }),

    // 5. DELETE
    deleteDepartment: builder.mutation<apiResponse, number>({
      query: (id) => ({
        url: `Department/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Departments"],
    }),
  }),
});

export const {
  useGetDepartmentsQuery,
  useGetActiveDepartmentsQuery, // ✅ อย่าลืม Export Hook ใหม่
  useGetDepartmentByIdQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} = departmentApi;

export default departmentApi;