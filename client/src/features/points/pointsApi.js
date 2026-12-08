import { api } from '../../app/api';

export const pointsApi = api.injectEndpoints({
  endpoints: (b) => ({
    leaderboard: b.query({ query: (params) => ({ url: '/points/leaderboard', params }), providesTags: ['Points'] }),
    myPoints: b.query({ query: () => '/points/me', providesTags: ['Points'] }),
    employeeOfMonth: b.query({ query: () => '/points/employee-of-month', providesTags: ['Points'] }),
    pointRules: b.query({ query: () => '/points/rules' }),
    manualPoints: b.mutation({ query: (body) => ({ url: '/points/manual', method: 'POST', body }), invalidatesTags: ['Points', 'Staff'] }),
  }),
});
export const { useLeaderboardQuery, useMyPointsQuery, useEmployeeOfMonthQuery, usePointRulesQuery, useManualPointsMutation } = pointsApi;
