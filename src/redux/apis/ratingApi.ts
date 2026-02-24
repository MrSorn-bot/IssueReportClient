import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { 
  RatingCreateDto, 
  RatingEditDto, 
  RatingResultDto 
} from "../../interfaces/dto/RatingDto";

export const ratingApi = createApi({
  reducerPath: "ratingApi",
  baseQuery: fetchBaseQuery({
    baseUrl: baseUrlAPI,
    prepareHeaders: async (headers) => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (token) {
          headers.set("authorization", `Bearer ${token}`);
        }
      } catch (error) {
        console.error("Error fetching token from AsyncStorage:", error);
      }
      return headers;
    },
  }),
  tagTypes: ["Rating", "Issues"],
  endpoints: (builder) => ({
    
    // ✅ 1. CREATE: ให้คะแนนงานซ่อม
    createRating: builder.mutation<RatingResultDto, RatingCreateDto>({
      query: (payload) => ({
        url: "Rating",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Rating", "Issues"],
    }),

    // ✅ 2. READ: ดูรายการคะแนนตามรหัสงาน
    getRatingsByIssueId: builder.query<RatingResultDto[], number>({
      query: (issueId) => `Rating/${issueId}`,
      providesTags: ["Rating"],
    }),

    // ✅ 3. UPDATE: แก้ไขรีวิว/คะแนน
    editRating: builder.mutation<RatingResultDto, RatingEditDto>({
      query: (payload) => ({
        url: "Rating",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Rating"],
    }),

    // ✅ 4. DELETE: ลบรีวิว
    deleteRating: builder.mutation<{ isSuccess: boolean; message: string }, number>({
      query: (id) => ({
        url: `Rating/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Rating", "Issues"],
    }),

    // ✅ 5. REPORT: ดึงรายงานสรุป รองรับการกรองตามวันที่
    // เปลี่ยนจาก void เป็น undefined เพื่อแก้ปัญหา Type Record<string, any>
    getRatingSummary: builder.query<any, { startDate?: string; endDate?: string } | undefined>({
      query: (params) => ({
        url: "Rating/Summary",
        method: "GET",
        // ✅ ใช้ params: params || undefined เพื่อป้องกัน TypeScript Error
        params: params || undefined, 
      }),
      providesTags: ["Rating"],
    }),

  }),
});

export const { 
  useCreateRatingMutation, 
  useGetRatingsByIssueIdQuery,
  useEditRatingMutation,
  useDeleteRatingMutation,
  useGetRatingSummaryQuery 
} = ratingApi;

export default ratingApi;