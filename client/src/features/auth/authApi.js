import { api } from '../../app/api';
import { setSession, clearSession } from './authSlice';
import { resetCart } from '../cart/cartSlice';

const syncSession = async (_arg, { dispatch, queryFulfilled }) => {
  try {
    const { data } = await queryFulfilled;
    dispatch(setSession(data));
  } catch { /* error shown by the caller */ }
};

export const authApi = api.injectEndpoints({
  endpoints: (b) => ({
    me: b.query({
      query: () => '/auth/me',
      providesTags: ['Me'],
      async onQueryStarted(_a, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setSession(data));
        } catch {
          dispatch(clearSession());
        }
      },
    }),
    login: b.mutation({ query: (body) => ({ url: '/auth/login', method: 'POST', body }), onQueryStarted: syncSession }),
    register: b.mutation({ query: (body) => ({ url: '/auth/register', method: 'POST', body }), onQueryStarted: syncSession }),
    logout: b.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      async onQueryStarted(_a, { dispatch, queryFulfilled }) {
        await queryFulfilled.catch(() => {});
        dispatch(clearSession());
        dispatch(resetCart());
        dispatch(api.util.resetApiState());
      },
    }),
    updateMe: b.mutation({ query: (body) => ({ url: '/auth/me', method: 'PATCH', body }), onQueryStarted: syncSession }),
    changePassword: b.mutation({ query: (body) => ({ url: '/auth/change-password', method: 'POST', body }) }),
    demoConsume: b.mutation({ query: (token) => ({ url: '/demo/consume', method: 'POST', body: { token } }) }),
  }),
});

export const { useMeQuery, useLoginMutation, useRegisterMutation, useLogoutMutation, useUpdateMeMutation, useChangePasswordMutation, useDemoConsumeMutation } = authApi;
