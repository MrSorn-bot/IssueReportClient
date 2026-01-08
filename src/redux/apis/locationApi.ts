import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import { apiResponse } from "../../interfaces"; // ✅ Import apiResponse มาใช้

// DTOs สำหรับส่งข้อมูลไป Backend (Request Body)
interface LocationCreateDto {
  name: string;
}

interface LocationUpdateDto {
  id: number;
  name: string;
}

const locationApi = createApi({
  reducerPath: "locationApi",
  baseQuery: fetchBaseQuery({
    baseUrl: baseUrlAPI,
  }),
  tagTypes: ["Locations"],

  endpoints: (builder) => ({
    // 1. GET ALL
    // Return Type เปลี่ยนเป็น apiResponse
    getLocations: builder.query<apiResponse, void>({
      query: () => ({
        url: "Location",
        method: "GET",
      }),
      providesTags: ["Locations"],
    }),

    // 2. GET BY ID
    getLocationById: builder.query<apiResponse, number>({
      query: (id) => ({
        url: `Location/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Locations", id }],
    }),

    // 3. CREATE
    createLocation: builder.mutation<apiResponse, LocationCreateDto>({
      query: (data) => ({
        url: "Location",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Locations"],
    }),

    // 4. UPDATE
    updateLocation: builder.mutation<apiResponse, LocationUpdateDto>({
      query: (data) => ({
        url: "Location",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Locations"],
    }),

    // 5. DELETE
    deleteLocation: builder.mutation<apiResponse, number>({
      query: (id) => ({
        url: `Location/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Locations"],
    }),
  }),
});

export const {
  useGetLocationsQuery,
  useGetLocationByIdQuery,
  useCreateLocationMutation,
  useUpdateLocationMutation,
  useDeleteLocationMutation,
} = locationApi;

export default locationApi;