import { user_url } from "../constant";
import { apiSlice } from "./apiSlice";

const userApiSlice = apiSlice.injectEndpoints({
  endpoints: (builders) => ({
    register: builders.mutation({
      query: (data) => ({
        url: `${user_url}/register`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),
    login: builders.mutation({
      query: (data) => ({
        url: `${user_url}/login`,
        method: "POST",
        body: data,
      }),
    }),
    refreshToken: builders.mutation({
      query: (data) => ({
        url: `${user_url}/refresh`,
        method: "POST",
        body: data,
      }),
    }),
    logout: builders.mutation({
      query: () => ({
        url: `${user_url}/logout`,
        method: "POST",
      }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useRefreshTokenMutation,
  useLogoutMutation
} = userApiSlice;

