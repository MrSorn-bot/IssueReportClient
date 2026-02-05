// src/redux/apis/issueUpdateApi.ts

// ✅ 1. Import issueApi ตัวหลักเข้ามา
import issueApi from './issueApi'; // ตรวจสอบ path ให้ถูกต้องว่าไฟล์ issueApi อยู่ไหน
import { CreateUpdatePayload, EditUpdatePayload } from '../../interfaces/issueUpdateModel';

// ✅ 2. ใช้ .injectEndpoints แทน createApi
export const issueUpdateApi = issueApi.injectEndpoints({
  endpoints: (builder) => ({

    // 1. ดูประวัติการอัปเดต
    getHistoryByIssueId: builder.query<any, number>({
      query: (issueId) => ({
        url: `IssueUpdate/history/${issueId}`,
        method: 'GET',
      }),
      providesTags: ['IssueUpdate'],
    }),

    // 2. สร้างรายการอัปเดตใหม่
    createUpdate: builder.mutation<any, CreateUpdatePayload>({
      query: (payload) => {
        const formData = new FormData();
        formData.append('issueId', payload.issueId.toString());
        formData.append('description', payload.description);
        
        if (payload.newStatus) {
          formData.append('newStatus', payload.newStatus);
        }

        if (payload.image) {
          formData.append('image', {
            uri: payload.image.uri,
            type: payload.image.mimeType || 'image/jpeg',
            name: payload.image.fileName || 'update.jpg',
          } as any);
        }

        return {
          url: 'IssueUpdate',
          method: 'POST',
          body: formData,
        };
      },
      // ✅ ตอนนี้ทำงานได้แล้ว! เพราะใช้ Store เดียวกัน
      // เมื่อสร้าง Update เสร็จ จะรีเฟรชประวัติ (IssueUpdate) และรีเฟรชงานหลัก (Issues) ทันที
      invalidatesTags: ['IssueUpdate', 'Issues'], 
    }),

    // 3. แก้ไขรายการอัปเดต
    editUpdate: builder.mutation<any, EditUpdatePayload>({
      query: (payload) => {
        const formData = new FormData();
        formData.append('id', payload.id.toString());
        formData.append('description', payload.description);

        if (payload.newImage) {
          formData.append('newImage', {
             uri: payload.newImage.uri,
             type: payload.newImage.mimeType || 'image/jpeg',
             name: payload.newImage.fileName || 'edit.jpg',
          } as any);
        }

        return {
          url: 'IssueUpdate',
          method: 'PUT',
          body: formData,
        };
      },
      invalidatesTags: ['IssueUpdate'],
    }),

    // 4. ลบรายการอัปเดต
    deleteUpdate: builder.mutation<any, number>({
      query: (id) => ({
        url: `IssueUpdate/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['IssueUpdate'],
    }),
  }),
  overrideExisting: false, // ป้องกันการทับ endpoints เดิมถ้ามีชื่อซ้ำ
});

// Export Hooks
export const {
  useGetHistoryByIssueIdQuery,
  useCreateUpdateMutation,
  useEditUpdateMutation,
  useDeleteUpdateMutation,
} = issueUpdateApi;