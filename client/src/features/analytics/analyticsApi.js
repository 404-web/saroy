import { api } from '../../app/api';

const q = (path) => (params) => ({ url: `/analytics/${path}`, params });
export const analyticsApi = api.injectEndpoints({
  endpoints: (b) => ({
    overview: b.query({ query: q('overview'), providesTags: ['Analytics'] }),
    revenueByDay: b.query({ query: q('revenue-by-day'), providesTags: ['Analytics'] }),
    revenueByHour: b.query({ query: q('revenue-by-hour'), providesTags: ['Analytics'] }),
    byCategory: b.query({ query: q('by-category'), providesTags: ['Analytics'] }),
    paymentMethods: b.query({ query: q('payment-methods'), providesTags: ['Analytics'] }),
    topDishes: b.query({ query: q('top-dishes'), providesTags: ['Analytics'] }),
    speed: b.query({ query: q('speed'), providesTags: ['Analytics'] }),
    warnings: b.query({ query: q('warnings'), providesTags: ['Analytics', 'Orders'] }),
    shiftReport: b.query({ query: q('shift-report'), providesTags: ['Analytics', 'Orders', 'Payments'] }),
  }),
});
export const {
  useOverviewQuery, useRevenueByDayQuery, useRevenueByHourQuery, useByCategoryQuery, usePaymentMethodsQuery,
  useTopDishesQuery, useSpeedQuery, useWarningsQuery, useShiftReportQuery,
} = analyticsApi;
