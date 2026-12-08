import { api } from '../../app/api';
import { setUnread } from './notificationsSlice';

export const notificationsApi = api.injectEndpoints({
  endpoints: (b) => ({
    notifications: b.query({
      query: () => '/notifications',
      providesTags: ['Notifications'],
      async onQueryStarted(_a, { dispatch, queryFulfilled }) {
        try { const { data } = await queryFulfilled; dispatch(setUnread(data.unread)); } catch { /* shown in UI */ }
      },
    }),
    readAll: b.mutation({ query: () => ({ url: '/notifications/read-all', method: 'POST' }), invalidatesTags: ['Notifications'] }),
    readOne: b.mutation({ query: (id) => ({ url: `/notifications/${id}/read`, method: 'PATCH' }), invalidatesTags: ['Notifications'] }),
  }),
});
export const { useNotificationsQuery, useReadAllMutation, useReadOneMutation } = notificationsApi;
