import { api } from '../../app/api';

export const menuApi = api.injectEndpoints({
  endpoints: (b) => ({
    categories: b.query({ query: () => '/categories', providesTags: ['Categories'] }),
    menu: b.query({ query: (params = {}) => ({ url: '/menu', params }), providesTags: ['Menu'] }),
    dish: b.query({ query: (slug) => `/menu/${slug}`, providesTags: ['Menu'] }),
    createDish: b.mutation({ query: (body) => ({ url: '/menu', method: 'POST', body }), invalidatesTags: ['Menu', 'Categories'] }),
    updateDish: b.mutation({ query: ({ id, body }) => ({ url: `/menu/${id}`, method: 'PATCH', body }), invalidatesTags: ['Menu', 'Categories'] }),
    setAvailability: b.mutation({
      query: ({ id, isAvailable }) => ({ url: `/menu/${id}/availability`, method: 'PATCH', body: { isAvailable } }),
      // Optimistic toggle for the stop-list.
      async onQueryStarted({ id, isAvailable }, { dispatch, queryFulfilled, getState }) {
        const patches = menuApi.util.selectInvalidatedBy(getState(), ['Menu'])
          .filter((q) => q.endpointName === 'menu')
          .map((q) => dispatch(menuApi.util.updateQueryData('menu', q.originalArgs, (draft) => {
            const it = draft.find((d) => d.id === id);
            if (it) it.isAvailable = isAvailable;
          })));
        try { await queryFulfilled; } catch { patches.forEach((p) => p.undo()); }
      },
      invalidatesTags: ['Categories'],
    }),
    deleteDish: b.mutation({ query: (id) => ({ url: `/menu/${id}`, method: 'DELETE' }), invalidatesTags: ['Menu', 'Categories'] }),
    createCategory: b.mutation({ query: (body) => ({ url: '/categories', method: 'POST', body }), invalidatesTags: ['Categories'] }),
    updateCategory: b.mutation({ query: ({ id, body }) => ({ url: `/categories/${id}`, method: 'PATCH', body }), invalidatesTags: ['Categories', 'Menu'] }),
    deleteCategory: b.mutation({ query: (id) => ({ url: `/categories/${id}`, method: 'DELETE' }), invalidatesTags: ['Categories'] }),
    reorderCategories: b.mutation({ query: (ids) => ({ url: '/categories/reorder', method: 'POST', body: { ids } }), invalidatesTags: ['Categories', 'Menu'] }),
    tables: b.query({ query: () => '/tables', providesTags: ['Tables'] }),
    tableByToken: b.query({ query: (token) => `/tables/by-token/${token}` }),
    freeTables: b.query({ query: () => '/tables/free', providesTags: ['Tables'] }),
    createTable: b.mutation({ query: (body) => ({ url: '/tables', method: 'POST', body }), invalidatesTags: ['Tables'] }),
    updateTable: b.mutation({ query: ({ id, body }) => ({ url: `/tables/${id}`, method: 'PATCH', body }), invalidatesTags: ['Tables'] }),
    deleteTable: b.mutation({ query: (id) => ({ url: `/tables/${id}`, method: 'DELETE' }), invalidatesTags: ['Tables'] }),
    setTableStatus: b.mutation({ query: ({ id, status }) => ({ url: `/tables/${id}/status`, method: 'PATCH', body: { status } }), invalidatesTags: ['Tables'] }),
    publicRatings: b.query({ query: () => '/ratings/public', providesTags: ['Ratings'] }),
  }),
});

export const {
  useCategoriesQuery, useMenuQuery, useDishQuery, useCreateDishMutation, useUpdateDishMutation, useSetAvailabilityMutation,
  useDeleteDishMutation, useCreateCategoryMutation, useUpdateCategoryMutation, useDeleteCategoryMutation, useReorderCategoriesMutation,
  useTablesQuery, useTableByTokenQuery, useFreeTablesQuery, useCreateTableMutation, useUpdateTableMutation, useDeleteTableMutation, useSetTableStatusMutation,
  usePublicRatingsQuery,
} = menuApi;
