import { api } from '../../app/api';

// Shown until the server answers — same values as the server defaults.
export const FALLBACK_SETTINGS = {
  restaurantName: 'Saroy',
  slogan: "Har bir taomda — saroy ta'mi",
  phone: '',
  address: '',
  serviceFeePercent: 10,
  currency: "so'm",
};

export const settingsApi = api.injectEndpoints({
  endpoints: (b) => ({
    settings: b.query({ query: () => '/settings', providesTags: ['Settings'] }),
    updateSettings: b.mutation({ query: (body) => ({ url: '/settings', method: 'PUT', body }), invalidatesTags: ['Settings'] }),
    promos: b.query({ query: () => '/promos', providesTags: ['Promos'] }),
    createPromo: b.mutation({ query: (body) => ({ url: '/promos', method: 'POST', body }), invalidatesTags: ['Promos'] }),
    updatePromo: b.mutation({ query: ({ id, ...body }) => ({ url: `/promos/${id}`, method: 'PATCH', body }), invalidatesTags: ['Promos'] }),
    checkPromo: b.mutation({ query: (body) => ({ url: '/promos/check', method: 'POST', body }) }),
  }),
});

export const {
  useSettingsQuery, useUpdateSettingsMutation, usePromosQuery, useCreatePromoMutation, useUpdatePromoMutation, useCheckPromoMutation,
} = settingsApi;

// Settings with fallbacks — components never wait for them.
export function useSettings() {
  const { data } = useSettingsQuery();
  return { ...FALLBACK_SETTINGS, ...data };
}
