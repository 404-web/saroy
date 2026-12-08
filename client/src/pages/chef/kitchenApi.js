import { api } from '../../app/api';

// The chef's own recent orders (server limits to the caller).
export const kitchenApi = api.injectEndpoints({
  endpoints: (b) => ({
    staffProfileOwn: b.query({ query: () => '/orders/mine-staff', providesTags: ['Orders'] }),
  }),
});
export const { useStaffProfileOwnQuery } = kitchenApi;
