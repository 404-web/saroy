import { api } from '../../../app/api';

export const homeApi = api.injectEndpoints({
  endpoints: (b) => ({
    publicStats: b.query({ query: () => '/public-stats', providesTags: ['Orders', 'Ratings'] }),
  }),
});
export const { usePublicStatsQuery } = homeApi;
