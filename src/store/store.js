import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './slices/productsSlice';
import cartReducer from './slices/cartSlice';
import authReducer from './slices/authSlice';
import ordersReducer from './slices/ordersSlice';
import inspectorReducer from './slices/inspectorSlice';
import {
  analyticsMiddleware,
  persistenceMiddleware,
} from './middleware/analyticsMiddleware';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer,
      inspector: inspectorReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(analyticsMiddleware, persistenceMiddleware),
  });
}

export const store = createAppStore();
