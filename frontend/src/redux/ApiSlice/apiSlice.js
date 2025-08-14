import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { BASE_URL } from "../constant";

// Base Query
const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  credentials: "include",
  prepareHeaders: (headers, { endpoint }) => {
    const publicEndpoints = ['login'];
    if (!publicEndpoints.includes(endpoint)) {
      const token = localStorage.getItem('token') ;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }
    return headers;
  }
});

// Wrap with re-auth: on 401, call refresh, store new access token, retry once
const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result?.error?.status === 401) {
    const refreshResult = await baseQuery({ url: '/api/user/refresh', method: 'POST' }, api, extraOptions);
    if (refreshResult?.data?.accessToken) {
      try { localStorage.setItem('token', refreshResult.data.accessToken); } catch {}
      // retry original request
      result = await baseQuery(args, api, extraOptions);
    } else {
      // refresh failed -> clear token
      try { localStorage.removeItem('token'); } catch {}
    }
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
  tagTypes: ["User"],
});


