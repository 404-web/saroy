import { createSlice } from '@reduxjs/toolkit';
import { setSession } from '../auth/authSlice';

const KEY = 'saroy_cart_v1';
const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && Array.isArray(parsed.items)) return parsed;
  } catch { /* corrupted storage → start empty */ }
  return null;
};

// owner: id of the user the saved cart belongs to (null = guest). A different user signing in on the same
// browser starts with an empty cart; a guest cart is carried into the account they sign in to.
const initial = { items: [], type: 'DINE_IN', table: null, note: '', drawerOpen: false, owner: null };

const cartSlice = createSlice({
  name: 'cart',
  initialState: { ...initial, ...(load() ?? {}), drawerOpen: false },
  reducers: {
    addItem(state, { payload }) {
      const { item, quantity = 1, note = '' } = payload;
      const key = `${item.id}:${note}`;
      const found = state.items.find((i) => i.key === key);
      if (found) found.quantity = Math.min(50, found.quantity + quantity);
      else state.items.push({ key, id: item.id, slug: item.slug, name: item.name, price: item.price, imageUrl: item.imageUrl, quantity, note });
    },
    setQuantity(state, { payload: { key, quantity } }) {
      if (quantity <= 0) state.items = state.items.filter((i) => i.key !== key);
      else {
        const it = state.items.find((i) => i.key === key);
        if (it) it.quantity = Math.min(50, quantity);
      }
    },
    removeItem(state, { payload: key }) { state.items = state.items.filter((i) => i.key !== key); },
    clearCart(state) { state.items = []; state.note = ''; },
    // Logout: nothing of this user's cart stays in the browser.
    resetCart() { return { ...initial }; },
    setType(state, { payload }) { state.type = payload; },
    setTable(state, { payload }) { state.table = payload; if (payload) state.type = 'DINE_IN'; },
    setNote(state, { payload }) { state.note = payload; },
    openDrawer(state) { state.drawerOpen = true; },
    closeDrawer(state) { state.drawerOpen = false; },
    // Drops dishes that became unavailable or changes their price.
    syncWithMenu(state, { payload: menu }) {
      const byId = new Map(menu.map((m) => [m.id, m]));
      state.items = state.items.filter((i) => byId.has(i.id)).map((i) => ({ ...i, price: byId.get(i.id).price }));
    },
  },
  extraReducers: (b) => {
    b.addCase(setSession, (state, { payload }) => {
      const id = payload.user?.id ?? null;
      if (id == null) return;
      if (state.owner != null && state.owner !== id) Object.assign(state, { ...initial, owner: id });
      else state.owner = id;
    });
  },
});

export const persistCart = (state) => {
  try {
    const { items, type, table, note, owner } = state.cart;
    localStorage.setItem(KEY, JSON.stringify({ items, type, table, note, owner }));
  } catch { /* storage full or disabled */ }
};

export const cartCount = (s) => s.cart.items.reduce((a, i) => a + i.quantity, 0);
export const cartSubtotal = (s) => s.cart.items.reduce((a, i) => a + i.quantity * i.price, 0);
export const cartQtyFor = (s, id) => s.cart.items.filter((i) => i.id === id).reduce((a, i) => a + i.quantity, 0);
// Same rounding as the server (to 100 so'm); percent comes from the restaurant settings.
export const serviceFee = (subtotal, type, percent = 10) => (type === 'DINE_IN' ? Math.round((subtotal * percent) / 100 / 100) * 100 : 0);

export const { addItem, setQuantity, removeItem, clearCart, resetCart, setType, setTable, setNote, openDrawer, closeDrawer, syncWithMenu } = cartSlice.actions;
export default cartSlice.reducer;
