import { notification_url } from "../constant";
import { apiSlice } from "./apiSlice";

const notificationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builders) => ({
    createNotification: builders.mutation({
      query: (data) => ({
        url: `${notification_url}/create`,
        method: "POST",
        body: data,
      }),
    }),
    getAllNotifications: builders.query({
      query: () => ({
        url: `${notification_url}/all`,
        method: "GET",
      }),
    }),
    markRead: builders.mutation({
      query: (id) => ({
        url: `${notification_url}/read/${id}`,
        method: "POST",
        body: {},
      }),
    }),
    markUnread: builders.mutation({
      query: (id) => ({
        url: `${notification_url}/unread/${id}`,
        method: "POST",
        body: {},
      }),
    }),
    markAllRead: builders.mutation({
      query: () => ({
        url: `${notification_url}/mark-all-read`,
        method: "POST",
        body: {},
      }),
    }),
  }),
});

export const {
  useCreateNotificationMutation,
  useGetAllNotificationsQuery,
  useMarkReadMutation,
  useMarkUnreadMutation,
  useMarkAllReadMutation,
} = notificationsApiSlice;
