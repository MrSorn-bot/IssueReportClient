import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrlAPI } from "../../common/SD";
import { apiResponse } from "../../interfaces";
import AsyncStorage from "@react-native-async-storage/async-storage";

const technicianApi = createApi({
  reducerPath: "technicianApi",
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
  tagTypes: ["Technicians"],

  endpoints: (builder) => ({
    getTechnicians: builder.query<apiResponse, void>({
      query: () => ({ url: "TechnicianProfile", method: "GET" }),
      providesTags: ["Technicians"],
    }),

    getTechnicianById: builder.query<apiResponse, string>({
      query: (userId) => ({ url: `TechnicianProfile/${userId}`, method: "GET" }),
      providesTags: (result, error, id) => [{ type: "Technicians", id }],
    }),

    createTechnician: builder.mutation<apiResponse, FormData>({
      query: (formData) => ({
        url: "TechnicianProfile",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Technicians"],
    }),

    updateTechnician: builder.mutation<apiResponse, FormData>({
      query: (formData) => ({
        url: "TechnicianProfile", // Method PUT
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["Technicians"],
    }),

    deleteTechnician: builder.mutation<apiResponse, string>({
      query: (userId) => ({
        url: `TechnicianProfile/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Technicians"],
    }),
  }),
});

export const {
  useGetTechniciansQuery,
  useGetTechnicianByIdQuery,
  useCreateTechnicianMutation,
  useUpdateTechnicianMutation,
  useDeleteTechnicianMutation,
} = technicianApi;

export default technicianApi;