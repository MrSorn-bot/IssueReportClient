import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import { apiResponse } from "../../interfaces";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const issueApi = createApi({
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
  // ✅ สำคัญ: ต้องประกาศ Tag ทั้งหมดที่นี่ รวมทั้ง "IssueUpdate" ที่ไฟล์ลูกจะใช้ด้วย
  tagTypes: ["Issues", "Technicians", "IssueUpdate"], 
  
  endpoints: (builder) => ({
    // 1. ดึงงานของฉัน
    getMyIssues: builder.query<apiResponse, void>({
      query: () => ({
        url: "Issue/my",
        method: "GET",
      }),
      providesTags: ["Issues"],
    }),

    // 2. ดึงงานทั้งหมด (Admin/Engineer)
    getAllIssues: builder.query<apiResponse, void>({
      query: () => ({
        url: "Issue",
        method: "GET",
      }),
      providesTags: ["Issues"],
    }),

    // 3. ดูรายละเอียดงาน
    getIssueById: builder.query<apiResponse, number>({
      query: (id) => ({
        url: `Issue/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Issues", id }],
    }),

    // 4. แจ้งซ่อม (User)
    createIssue: builder.mutation<apiResponse, FormData>({
      query: (formData) => ({
        url: "Issue",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Issues"],
    }),

    // 5. แก้ไขงาน (User)
    updateIssueByUser: builder.mutation<apiResponse, FormData>({
      query: (formData) => ({
        url: "Issue/user",
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["Issues"],
    }),

    // 6. อัปเดตสถานะ (Admin/Engineer)
    updateIssueStatus: builder.mutation<apiResponse, any>({
      query: (statusData) => ({
        url: "Issue/status",
        method: "PUT",
        body: statusData,
      }),
      // รีเฟรชลิสต์งาน และ งานที่เจาะจง
      invalidatesTags: (result, error, arg) => [
        "Issues",
        { type: "Issues", id: arg.id },
      ],
    }),

    // 7. ลบงาน
    deleteIssue: builder.mutation<apiResponse, number>({
      query: (id) => ({
        url: `Issue/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Issues"],
    }),

    // ============================================================
    // ส่วนเสริมสำหรับ Admin (มอบหมายงาน)
    // ============================================================
    
    // 8. ดึงรายชื่อช่าง
    getTechnicians: builder.query<apiResponse, void>({
      query: () => ({
        url: "Auth/technicians",
        method: "GET",
      }),
      providesTags: ["Technicians"],
    }),

    // 9. มอบหมายงานให้ช่าง (Assign)
    assignIssue: builder.mutation<apiResponse, { issueId: number; assignedToId: string | null }>({
      query: (data) => ({
        url: "Issue/assign",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, arg) => [
        "Issues",
        { type: "Issues", id: arg.issueId },
      ],
    }),

  }),
});

// Export Hooks
export const {
  useGetMyIssuesQuery,
  useGetAllIssuesQuery,
  useGetIssueByIdQuery,
  useCreateIssueMutation,
  useUpdateIssueByUserMutation,
  useUpdateIssueStatusMutation,
  useDeleteIssueMutation,
  useGetTechniciansQuery,
  useAssignIssueMutation,
} = issueApi;

export default issueApi;