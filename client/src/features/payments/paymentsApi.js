import { api } from '../../app/api';

const inv = (_r, _e, { orderId }) => ['Orders', { type: 'Order', id: orderId }, 'Payments', 'Tables', 'Points', 'Analytics'];

export const paymentsApi = api.injectEndpoints({
  endpoints: (b) => ({
    payCash: b.mutation({ query: (body) => ({ url: '/payments/cash', method: 'POST', body }), invalidatesTags: inv }),
    payCard: b.mutation({ query: (body) => ({ url: '/payments/card', method: 'POST', body }), invalidatesTags: inv }),
    payments: b.query({ query: (params) => ({ url: '/payments', params }), providesTags: ['Payments'] }),
  }),
});
export const { usePayCashMutation, usePayCardMutation, usePaymentsQuery } = paymentsApi;
