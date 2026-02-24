import { issueApi } from './issueApi';

// กำหนด Type ของข้อมูลที่จะรับมาจากหน้าจอ
export interface CreateUpdatePayload {
  issueId: number;
  description: string;
  newStatus?: string;
  image?: {
    uri: string;
    fileName?: string;
    mimeType?: string;
  };
}

export interface EditUpdatePayload {
  id: number;
  description: string;
  newImage?: {
    uri: string;
    fileName?: string;
    mimeType?: string;
  };
}

export const issueUpdateApi = issueApi.injectEndpoints({
  // ✅ ต้องใส่ true เพื่อป้องกัน Error "override already-existing endpointName"
  overrideExisting: true, 
  
  endpoints: (builder) => ({

    // 1. ดูประวัติการซ่อม
    getHistoryByIssueId: builder.query<any, number>({
      query: (issueId) => ({
        url: `IssueUpdate/history/${issueId}`, // เช็ค URL Backend ให้ตรง (บางที่อาจจะเป็น `IssueUpdate?issueId=${issueId}`)
        method: 'GET',
      }),
      providesTags: ['IssueUpdate'],
    }),

    // 2. สร้างรายการอัปเดตใหม่ (รับ Object -> แปลงเป็น FormData)
    createUpdate: builder.mutation<any, CreateUpdatePayload>({
      query: (payload) => {
        const formData = new FormData();
        // แปลงข้อมูลลง FormData
        formData.append('issueId', payload.issueId.toString());
        formData.append('description', payload.description);
        
        if (payload.newStatus) {
          formData.append('newStatus', payload.newStatus);
        }

        if (payload.image) {
          // React Native ต้องการ object ที่มี uri, name, type สำหรับการ upload
          formData.append('image', {
            uri: payload.image.uri,
            type: payload.image.mimeType || 'image/jpeg', // ถ้าไม่มี type ให้ default เป็น jpeg
            name: payload.image.fileName || 'update.jpg',
          } as any);
        }

        return {
          url: 'IssueUpdate',
          method: 'POST',
          body: formData,
        };
      },
      // รีเฟรชประวัติ (IssueUpdate) และรีเฟรชงานหลัก (Issues) เพื่อให้อัปเดตสถานะล่าสุด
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
});

// Export Hooks
export const {
  useGetHistoryByIssueIdQuery,
  useCreateUpdateMutation,
  useEditUpdateMutation,
  useDeleteUpdateMutation,
} = issueUpdateApi;