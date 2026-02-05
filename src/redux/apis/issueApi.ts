import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import { apiResponse } from "../../interfaces";
import AsyncStorage from "@react-native-async-storage/async-storage";

const issueApi = createApi({
  reducerPath: "issueApi",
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
  // ✅ เพิ่ม Tag "Technicians" เพื่อจัดการ Cache ของรายชื่อช่าง
  tagTypes: ["Issues", "Technicians", "IssueUpdate"],
  endpoints: (builder) => ({
    // 1. Get My Issues
    getMyIssues: builder.query<apiResponse, void>({
      query: () => ({
        url: "Issue/my",
        method: "GET",
      }),
      providesTags: ["Issues"],
    }),

    // 2. Get All Issues
    getAllIssues: builder.query<apiResponse, void>({
      query: () => ({
        url: "Issue",
        method: "GET",
      }),
      providesTags: ["Issues"],
    }),

    // 3. Get Issue Detail
    getIssueById: builder.query<apiResponse, number>({
      query: (id) => ({
        url: `Issue/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Issues", id }],
    }),

    // 4. Create Issue
    createIssue: builder.mutation<apiResponse, FormData>({
      query: (formData) => ({
        url: "Issue",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Issues"],
    }),

    // 5. Update Issue (User)
    updateIssueByUser: builder.mutation<apiResponse, FormData>({
      query: (formData) => ({
        url: "Issue/user",
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["Issues"],
    }),

    // 6. Update Status (Admin)
    updateIssueStatus: builder.mutation<apiResponse, any>({
      query: (statusData) => ({
        url: "Issue/status",
        method: "PUT",
        body: statusData,
      }),
      invalidatesTags: (result, error, arg) => [
        "Issues",
        { type: "Issues", id: arg.id },
      ],
    }),

    // 7. Delete Issue
    deleteIssue: builder.mutation<apiResponse, number>({
      query: (id) => ({
        url: `Issue/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Issues"],
    }),

    // ============================================================
    // ✅ 8. Get Technicians (เพิ่มใหม่: ดึงรายชื่อช่าง)
    // ============================================================
    getTechnicians: builder.query<apiResponse, void>({
      query: () => ({
        url: "Auth/technicians", // ต้องตรงกับ AuthController -> [HttpGet("technicians")]
        method: "GET",
      }),
      providesTags: ["Technicians"],
    }),

    // ============================================================
    // ✅ 9. Assign Issue (เพิ่มใหม่: มอบหมายงานให้ช่าง)
    // ============================================================
    assignIssue: builder.mutation<apiResponse, { issueId: number; assignedToId: string }>({
      query: (data) => ({
        url: "Issue/assign", // ต้องตรงกับ IssueController -> [HttpPut("assign")]
        method: "PUT",
        body: data,
      }),
      // เมื่อ Assign เสร็จ ให้รีเฟรชข้อมูล Issues และ Detail ของงานนั้นๆ
      invalidatesTags: (result, error, arg) => [
        "Issues",
        { type: "Issues", id: arg.issueId },
      ],
    }),

  }),
});

export const {
  useGetMyIssuesQuery,
  useGetAllIssuesQuery,
  useGetIssueByIdQuery,
  useCreateIssueMutation,
  useUpdateIssueByUserMutation,
  useUpdateIssueStatusMutation,
  useDeleteIssueMutation,
  
  // ✅ Export Hooks ที่เพิ่มมาใหม่
  useGetTechniciansQuery,
  useAssignIssueMutation,
} = issueApi;

export default issueApi;