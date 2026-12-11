import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';
import { clearCart } from './cartSlice';

export const submitOrder = createAsyncThunk(
  'orders/submitOrder',
  async ({ items, totals, shipping, paymentMethod, user }, { dispatch, rejectWithValue }) => {
    await new Promise((r) => setTimeout(r, 550));
    if (!items || items.length === 0) {
      return rejectWithValue('Cannot submit an order with an empty cart.');
    }
    const order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      customer: user?.name || shipping.fullName,
      email: user?.email || shipping.email,
      shipping,
      paymentMethod,
      items,
      totals,
      status: 'Confirmed',
    };
    dispatch(clearCart());
    return order;
  }
);

const savedOrders = loadFromStorage(STORAGE_KEYS.ORDERS, []);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    history: Array.isArray(savedOrders) ? savedOrders : [],
    lastOrder: null,
    status: 'idle',
    error: null,
  },
  reducers: {
    resetOrderStatus(state) {
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(submitOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.lastOrder = action.payload;
        state.history.unshift(action.payload);
      })
      .addCase(submitOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Order placement failed.';
      });
  },
});

export const { resetOrderStatus } = ordersSlice.actions;
export const selectOrdersHistory = (state) => state.orders.history;
export const selectLastOrder = (state) => state.orders.lastOrder;
export const selectOrderStatus = (state) => state.orders.status;
export const selectOrderError = (state) => state.orders.error;

export default ordersSlice.reducer;
