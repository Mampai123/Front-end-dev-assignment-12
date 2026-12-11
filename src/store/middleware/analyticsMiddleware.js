import { recordEvent } from '../slices/inspectorSlice';
import { saveToStorage, STORAGE_KEYS } from '../../utils/storage';

export const analyticsMiddleware = (store) => (next) => (action) => {
  if (action.type?.startsWith('inspector/')) {
    return next(action);
  }

  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const result = next(action);
  const durationMs = Number(
    ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start).toFixed(2)
  );

  store.dispatch(
    recordEvent({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: action.type,
      timestamp: new Date().toLocaleTimeString(),
      durationMs,
      hasPayload: action.payload !== undefined,
    })
  );

  return result;
};

export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const state = store.getState();

  if (action.type?.startsWith('cart/')) {
    saveToStorage(STORAGE_KEYS.CART, {
      items: state.cart.items,
      promoCode: state.cart.promoCode,
    });
  } else if (action.type?.startsWith('products/set') || action.type === 'products/resetFilters') {
    saveToStorage(STORAGE_KEYS.PREFS, state.products.filters);
  } else if (action.type?.startsWith('auth/')) {
    saveToStorage(STORAGE_KEYS.AUTH, {
      user: state.auth.user,
      token: state.auth.token,
    });
  } else if (action.type?.startsWith('orders/')) {
    saveToStorage(STORAGE_KEYS.ORDERS, state.orders.history);
  }

  return result;
};
