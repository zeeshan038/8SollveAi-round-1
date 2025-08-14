import { tenant_url } from "../constant";
import { apiSlice } from "./apiSlice";

const tenantsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builders) => ({
    getTenants: builders.query({
      query: () => ({
        url: `${tenant_url}/all`,
        method: "GET",
      }),
    }),
    addTenant: builders.mutation({
      query: (data) => ({
        url: `${tenant_url}/create`,
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useGetTenantsQuery,
  useAddTenantMutation,
} = tenantsApiSlice;
