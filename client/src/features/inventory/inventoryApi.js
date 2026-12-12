import { api } from '../../app/api';

export const inventoryApi = api.injectEndpoints({
  endpoints: (b) => ({
    inventory: b.query({ query: () => '/inventory', providesTags: ['Inventory'] }),
    inventorySummary: b.query({ query: () => '/inventory/summary', providesTags: ['Inventory'] }),
    movements: b.query({ query: (id) => `/inventory/${id}/movements`, providesTags: ['Inventory'] }),
    createIngredient: b.mutation({ query: (body) => ({ url: '/inventory', method: 'POST', body }), invalidatesTags: ['Inventory'] }),
    updateIngredient: b.mutation({ query: ({ id, ...body }) => ({ url: `/inventory/${id}`, method: 'PATCH', body }), invalidatesTags: ['Inventory'] }),
    stockMove: b.mutation({
      query: ({ id, ...body }) => ({ url: `/inventory/${id}/movement`, method: 'POST', body }),
      invalidatesTags: ['Inventory', 'Menu'],
    }),
    recipe: b.query({ query: (menuItemId) => `/inventory/recipes/${menuItemId}`, providesTags: ['Inventory'] }),
    saveRecipe: b.mutation({
      query: ({ menuItemId, items }) => ({ url: `/inventory/recipes/${menuItemId}`, method: 'PUT', body: { items } }),
      invalidatesTags: ['Inventory', 'Menu'],
    }),
  }),
});
export const {
  useInventoryQuery, useInventorySummaryQuery, useMovementsQuery, useCreateIngredientMutation, useUpdateIngredientMutation,
  useStockMoveMutation, useRecipeQuery, useSaveRecipeMutation,
} = inventoryApi;
