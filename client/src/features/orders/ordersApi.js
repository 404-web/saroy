import { api } from '../../app/api';

const act = (path, method = 'POST') => ({ id, ...body }) => ({ url: `/orders/${id}/${path}`, method, body });
const inv = (_r, _e, { id }) => ['Orders', { type: 'Order', id }, 'Tables', 'Points'];

export const ordersApi = api.injectEndpoints({
  endpoints: (b) => ({
    createOrder: b.mutation({ query: (body) => ({ url: '/orders', method: 'POST', body }), invalidatesTags: ['Orders', 'Tables'] }),
    myOrders: b.query({ query: () => '/orders/my', providesTags: ['Orders'] }),
    activeOrders: b.query({ query: () => '/orders/active', providesTags: ['Orders'] }),
    orders: b.query({ query: (params) => ({ url: '/orders', params }), providesTags: ['Orders'] }),
    order: b.query({ query: (id) => `/orders/${id}`, providesTags: (_r, _e, id) => [{ type: 'Order', id: Number(id) }] }),
    receipt: b.query({ query: (id) => `/orders/${id}/receipt`, providesTags: (_r, _e, id) => [{ type: 'Order', id: Number(id) }] }),
    editItems: b.mutation({ query: act('items', 'PATCH'), invalidatesTags: inv }),
    sendToKitchen: b.mutation({ query: act('send-to-kitchen'), invalidatesTags: inv }),
    reassignWaiter: b.mutation({ query: act('reassign-waiter'), invalidatesTags: inv }),
    startCooking: b.mutation({ query: act('start-cooking'), invalidatesTags: inv }),
    setItemStatus: b.mutation({
      query: ({ id, itemId, itemStatus }) => ({ url: `/orders/${id}/items/${itemId}/status`, method: 'PATCH', body: { itemStatus } }),
      invalidatesTags: inv,
    }),
    markReady: b.mutation({ query: act('ready'), invalidatesTags: inv }),
    markServed: b.mutation({ query: act('served'), invalidatesTags: inv }),
    cancelOrder: b.mutation({ query: act('cancel'), invalidatesTags: inv }),
    callWaiter: b.mutation({ query: act('call-waiter') }),
    rate: b.mutation({ query: (body) => ({ url: '/ratings', method: 'POST', body }), invalidatesTags: (_r, _e, { orderId }) => ['Orders', { type: 'Order', id: orderId }] }),
  }),
});

export const {
  useCreateOrderMutation, useMyOrdersQuery, useActiveOrdersQuery, useOrdersQuery, useOrderQuery, useReceiptQuery,
  useEditItemsMutation, useSendToKitchenMutation, useReassignWaiterMutation, useStartCookingMutation, useSetItemStatusMutation,
  useMarkReadyMutation, useMarkServedMutation, useCancelOrderMutation, useCallWaiterMutation, useRateMutation,
} = ordersApi;
