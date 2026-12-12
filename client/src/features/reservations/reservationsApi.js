import { api } from '../../app/api';

export const reservationsApi = api.injectEndpoints({
  endpoints: (b) => ({
    reservationSlots: b.query({ query: (params) => ({ url: '/reservations/slots', params }), providesTags: ['Reservations'] }),
    createReservation: b.mutation({ query: (body) => ({ url: '/reservations', method: 'POST', body }), invalidatesTags: ['Reservations'] }),
    myReservations: b.query({ query: () => '/reservations/mine', providesTags: ['Reservations'] }),
    reservations: b.query({ query: (params) => ({ url: '/reservations', params }), providesTags: ['Reservations'] }),
    confirmReservation: b.mutation({
      query: ({ id, tableId }) => ({ url: `/reservations/${id}/confirm`, method: 'POST', body: { tableId } }),
      invalidatesTags: ['Reservations', 'Tables'],
    }),
    setReservationStatus: b.mutation({
      query: ({ id, status, reason }) => ({ url: `/reservations/${id}/status`, method: 'POST', body: { status, reason } }),
      invalidatesTags: ['Reservations', 'Tables'],
    }),
  }),
});
export const {
  useReservationSlotsQuery, useCreateReservationMutation, useMyReservationsQuery, useReservationsQuery,
  useConfirmReservationMutation, useSetReservationStatusMutation,
} = reservationsApi;
