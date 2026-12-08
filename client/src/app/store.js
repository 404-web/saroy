import { configureStore } from '@reduxjs/toolkit';
import { api } from './api';
import authReducer from '../features/auth/authSlice';
import cartReducer, { persistCart } from '../features/cart/cartSlice';
import notificationsReducer from '../features/notifications/notificationsSlice';
import { socketMiddleware } from '../features/socket/socketMiddleware';

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    auth: authReducer,
    cart: cartReducer,
    notifications: notificationsReducer,
  },
  middleware: (gDM) => gDM().concat(api.middleware, socketMiddleware),
});

let lastCart = store.getState().cart;
store.subscribe(() => {
  const cart = store.getState().cart;
  if (cart !== lastCart) { lastCart = cart; persistCart(store.getState()); }
});
