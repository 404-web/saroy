import { api } from '../../app/api';

export const staffApi = api.injectEndpoints({
  endpoints: (b) => ({
    staff: b.query({ query: () => '/staff', providesTags: ['Staff'] }),
    createStaff: b.mutation({ query: (body) => ({ url: '/staff', method: 'POST', body }), invalidatesTags: ['Staff'] }),
    updateStaff: b.mutation({ query: ({ id, ...body }) => ({ url: `/staff/${id}`, method: 'PATCH', body }), invalidatesTags: ['Staff'] }),
    resetPassword: b.mutation({ query: (id) => ({ url: `/staff/${id}/reset-password`, method: 'POST' }) }),
    staffProfile: b.query({ query: (id) => `/staff/${id}/profile`, providesTags: ['Staff', 'Points'] }),
    audit: b.query({ query: (params) => ({ url: '/audit', params }), providesTags: ['Audit'] }),
    demoStatus: b.query({ query: () => '/demo/status', providesTags: ['Demo'] }),
    demoStart: b.mutation({ query: (body) => ({ url: '/demo/start', method: 'POST', body }), invalidatesTags: ['Demo'] }),
    demoStop: b.mutation({ query: () => ({ url: '/demo/stop', method: 'POST' }), invalidatesTags: ['Demo'] }),
    demoReset: b.mutation({ query: () => ({ url: '/demo/reset', method: 'POST' }) }),
    impersonateLinks: b.mutation({ query: () => ({ url: '/demo/impersonate-link', method: 'POST' }) }),
  }),
});
export const {
  useStaffQuery, useCreateStaffMutation, useUpdateStaffMutation, useResetPasswordMutation, useStaffProfileQuery, useAuditQuery,
  useDemoStatusQuery, useDemoStartMutation, useDemoStopMutation, useDemoResetMutation, useImpersonateLinksMutation,
} = staffApi;
