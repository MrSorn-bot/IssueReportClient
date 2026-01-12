import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import { apiResponse } from "../../interfaces";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { IssueCategoryCreateDto } from "../../interfaces/dto/IssueCategoryDto/IssueCategoryCreateDto";
import { IssueCategoryUpdateDto } from "../../interfaces/dto/IssueCategoryDto/IssueCategoryUpdateDto";

const issueCategoryApi = createApi({
  reducerPath: "issueCategoryApi",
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
  tagTypes: ["IssueCategories"], // Tag สำหรับ Refresh ข้อมูล

  endpoints: (builder) => ({
    // 1. GET ALL
    getIssueCategories: builder.query<apiResponse, void>({
      query: () => ({
        url: "IssueCategory",
        method: "GET",
      }),
      providesTags: ["IssueCategories"],
    }),

    // 2. GET BY ID
    getIssueCategoryById: builder.query<apiResponse, number>({
      query: (id) => ({
        url: `IssueCategory/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "IssueCategories", id }],
    }),

    // 3. CREATE
    createIssueCategory: builder.mutation<apiResponse, IssueCategoryCreateDto>({
      query: (data) => ({
        url: "IssueCategory",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["IssueCategories"],
    }),

    // 4. UPDATE
    updateIssueCategory: builder.mutation<apiResponse, IssueCategoryUpdateDto>({
      query: (data) => ({
        url: `IssueCategory/${data.id}`, // ⚠️ บางที Controller รับ ID ใน URL ด้วย เช็ค C# ดีๆ
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["IssueCategories"],
    }),

    // 5. DELETE
    deleteIssueCategory: builder.mutation<apiResponse, number>({
      query: (id) => ({
        url: `IssueCategory/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["IssueCategories"],
    }),
  }),
});

export const {
  useGetIssueCategoriesQuery,
  useGetIssueCategoryByIdQuery,
  useCreateIssueCategoryMutation,
  useUpdateIssueCategoryMutation,
  useDeleteIssueCategoryMutation,
} = issueCategoryApi;

export default issueCategoryApi;