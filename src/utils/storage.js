const safeWindow = typeof window !== 'undefined' ? window : null;

export function loadFromStorage(key, fallback) {
  if (!safeWindow?.localStorage) return fallback;
  try {
    const raw = safeWindow.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  if (!safeWindow?.localStorage) return;
  try {
    safeWindow.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const STORAGE_KEYS = {
  CART: 'novacart_cart_v1',
  PREFS: 'novacart_prefs_v1',
  AUTH: 'novacart_auth_v1',
  ORDERS: 'novacart_orders_v1',
};
