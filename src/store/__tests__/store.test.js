import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store';
import {
  addToCart,
  applyPromoCode,
  selectCartTotals,
  updateQuantity,
} from '../slices/cartSlice';
import {
  FALLBACK_PRODUCTS,
  fetchProducts,
  selectFilteredProducts,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
} from '../slices/productsSlice';
import { loginUser, logout, selectIsAuthenticated } from '../slices/authSlice';
import { submitOrder } from '../slices/ordersSlice';

describe('NovaCart Redux Toolkit Store', () => {
  it('calculates cart subtotal, discount, tax, and final price via memoized selectors', () => {
    const store = createAppStore();
    store.dispatch(addToCart({ id: 1, title: 'Item A', price: 100 }));
    store.dispatch(addToCart({ id: 2, title: 'Item B', price: 50 }));
    store.dispatch(updateQuantity({ id: 2, quantity: 2 })); // subtotal = 200
    store.dispatch(applyPromoCode('SAVE10')); // 10% off -> 20 discount, 180 taxable, 14.4 tax -> 194.4

    const totals = selectCartTotals(store.getState());
    expect(totals.subtotal).toBe(200);
    expect(totals.discount).toBe(20);
    expect(totals.tax).toBe(14.4);
    expect(totals.finalPrice).toBe(194.4);
    expect(totals.itemCount).toBe(3);
  });

  it('normalizes products via createEntityAdapter and filters/sorts via memoized selectors', async () => {
    const store = createAppStore();
    await store.dispatch(fetchProducts({ useFallback: true }));

    expect(store.getState().products.status).toBe('succeeded');
    expect(store.getState().products.ids.length).toBe(FALLBACK_PRODUCTS.length);

    store.dispatch(setSelectedCategory('electronics'));
    store.dispatch(setSortBy('price-asc'));
    const electronics = selectFilteredProducts(store.getState());
    expect(electronics.length).toBe(2);
    expect(electronics[0].price).toBeLessThanOrEqual(electronics[1].price);

    store.dispatch(setSelectedCategory('all'));
    store.dispatch(setSearchQuery('Backpack'));
    const searched = selectFilteredProducts(store.getState());
    expect(searched).toHaveLength(1);
    expect(searched[0].id).toBe(1);
  });

  it('handles async thunk error state when API fails', async () => {
    const store = createAppStore();
    await store.dispatch(fetchProducts({ simulateError: true }));
    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toContain('Simulated Fake Store API failure');
  });

  it('handles authentication and order submission async flow + custom middleware analytics', async () => {
    const store = createAppStore();
    await store.dispatch(
      loginUser({ name: 'Test User', email: 'test@example.com', password: 'secret' })
    );
    expect(selectIsAuthenticated(store.getState())).toBe(true);

    store.dispatch(addToCart({ id: 1, title: 'Backpack', price: 100 }));
    const totals = selectCartTotals(store.getState());
    await store.dispatch(
      submitOrder({
        items: store.getState().cart.items,
        totals,
        shipping: { fullName: 'Test User', address: '1 Main St', city: 'NYC' },
        paymentMethod: 'Card',
        user: store.getState().auth.user,
      })
    );

    expect(store.getState().orders.history).toHaveLength(1);
    expect(store.getState().cart.items).toHaveLength(0);
    expect(store.getState().inspector.analytics.checkouts).toBe(1);

    store.dispatch(logout());
    expect(selectIsAuthenticated(store.getState())).toBe(false);
  });
});
