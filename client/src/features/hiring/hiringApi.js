import { api } from '../../app/api';

export const hiringApi = api.injectEndpoints({
  endpoints: (b) => ({
    vacancies: b.query({ query: () => '/vacancies', providesTags: ['Vacancies'] }),
    vacancy: b.query({ query: (id) => `/vacancies/${id}`, providesTags: ['Vacancies'] }),
    createVacancy: b.mutation({ query: (body) => ({ url: '/vacancies', method: 'POST', body }), invalidatesTags: ['Vacancies'] }),
    updateVacancy: b.mutation({ query: ({ id, ...body }) => ({ url: `/vacancies/${id}`, method: 'PATCH', body }), invalidatesTags: ['Vacancies'] }),
    apply: b.mutation({ query: ({ id, form }) => ({ url: `/vacancies/${id}/apply`, method: 'POST', body: form }) }),
    searchLinks: b.query({ query: ({ id, city, q }) => ({ url: `/vacancies/${id}/search-links`, params: { city, q } }) }),
    candidates: b.query({ query: (params) => ({ url: '/candidates', params }), providesTags: ['Candidates'] }),
    createCandidate: b.mutation({ query: (body) => ({ url: '/candidates', method: 'POST', body }), invalidatesTags: ['Candidates', 'Vacancies'] }),
    updateCandidate: b.mutation({
      query: ({ id, ...body }) => ({ url: `/candidates/${id}`, method: 'PATCH', body }),
      async onQueryStarted({ id, ...body }, { dispatch, queryFulfilled, getState }) {
        // Optimistic kanban move.
        const patches = hiringApi.util.selectInvalidatedBy(getState(), ['Candidates'])
          .filter((x) => x.endpointName === 'candidates')
          .map((x) => dispatch(hiringApi.util.updateQueryData('candidates', x.originalArgs, (draft) => {
            const c = draft.find((d) => d.id === id);
            if (c) Object.assign(c, body);
          })));
        try { await queryFulfilled; } catch { patches.forEach((p) => p.undo()); }
      },
      invalidatesTags: ['Vacancies'],
    }),
    hire: b.mutation({ query: ({ id, ...body }) => ({ url: `/candidates/${id}/hire`, method: 'POST', body }), invalidatesTags: ['Candidates', 'Vacancies', 'Staff'] }),
  }),
});
export const {
  useVacanciesQuery, useVacancyQuery, useCreateVacancyMutation, useUpdateVacancyMutation, useApplyMutation, useSearchLinksQuery,
  useCandidatesQuery, useCreateCandidateMutation, useUpdateCandidateMutation, useHireMutation,
} = hiringApi;
