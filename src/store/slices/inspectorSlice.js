import { createSlice } from '@reduxjs/toolkit';

const inspectorSlice = createSlice({
  name: 'inspector',
  initialState: {
    events: [],
    analytics: {
      totalDispatches: 0,
      cartAdditions: 0,
      searches: 0,
      checkouts: 0,
    },
  },
  reducers: {
    recordEvent(state, action) {
      state.events.unshift(action.payload);
      if (state.events.length > 40) {
        state.events.length = 40;
      }
      state.analytics.totalDispatches += 1;
      if (action.payload.type === 'cart/addToCart') {
        state.analytics.cartAdditions += 1;
      } else if (action.payload.type === 'products/setSearchQuery') {
        state.analytics.searches += 1;
      } else if (action.payload.type === 'orders/submitOrder/fulfilled') {
        state.analytics.checkouts += 1;
      }
    },
    clearEvents(state) {
      state.events = [];
    },
  },
});

export const { recordEvent, clearEvents } = inspectorSlice.actions;
export const selectInspector = (state) => state.inspector;
export default inspectorSlice.reducer;
