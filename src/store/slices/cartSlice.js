import { createSelector, createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

export const PROMO_CODES = {
  SAVE10: { code: 'SAVE10', rate: 0.1, label: '10% Off' },
  VIP20: { code: 'VIP20', rate: 0.2, label: '20% VIP Off' },
};

export const TAX_RATE = 0.08;

const savedCart = loadFromStorage(STORAGE_KEYS.CART, {
  items: [],
  promoCode: '',
  promoError: '',
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: savedCart.items || [],
    promoCode: savedCart.promoCode || '',
    promoError: '',
  },
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          category: product.category,
          quantity: 1,
        });
      }
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const item = state.items.find((i) => i.id === id);
      if (!item) return;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.id !== id);
      } else {
        item.quantity = quantity;
      }
    },
    removeFromCart(state, action) {
      const id = action.payload;
      state.items = state.items.filter((i) => i.id !== id);
    },
    applyPromoCode(state, action) {
      const normalized = String(action.payload || '').trim().toUpperCase();
      if (!normalized) {
        state.promoCode = '';
        state.promoError = '';
        return;
      }
      if (PROMO_CODES[normalized]) {
        state.promoCode = normalized;
        state.promoError = '';
      } else {
        state.promoError = 'Invalid coupon. Try SAVE10 or VIP20.';
      }
    },
    clearPromoCode(state) {
      state.promoCode = '';
      state.promoError = '';
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = '';
      state.promoError = '';
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyPromoCode,
  clearPromoCode,
  clearCart,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartPromoCode = (state) => state.cart.promoCode;
export const selectCartPromoError = (state) => state.cart.promoError;

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartTotals = createSelector(
  [selectCartItems, selectCartPromoCode],
  (items, promoCode) => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const promo = PROMO_CODES[promoCode] || null;
    const discountRate = promo ? promo.rate : 0;
    const discount = subtotal * discountRate;
    const taxableAmount = Math.max(subtotal - discount, 0);
    const tax = taxableAmount * TAX_RATE;
    const finalPrice = taxableAmount + tax;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      discountRate,
      tax: Number(tax.toFixed(2)),
      finalPrice: Number(finalPrice.toFixed(2)),
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    };
  }
);

export default cartSlice.reducer;
