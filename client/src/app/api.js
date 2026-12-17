import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// One base API; features inject their endpoints. Cookies carry the JWT.
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api', credentials: 'include' }),
  tagTypes: ['Me', 'Menu', 'Categories', 'Tables', 'Orders', 'Order', 'Payments', 'Points', 'Staff', 'Analytics', 'Vacancies', 'Candidates', 'Notifications', 'Audit', 'Demo', 'Ratings', 'Reservations', 'Inventory', 'Settings', 'Promos'],
  endpoints: () => ({}),
});

// Uzbek error message from an RTK Query error.
export const errMsg = (e, fallback = 'Nimadir xato ketdi') =>
  e?.data?.error?.message || (e?.status === 'FETCH_ERROR' ? "Server bilan aloqa yo'q" : fallback);
