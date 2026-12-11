import {
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
  createSlice,
} from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

export const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
  sortComparer: (a, b) => a.id - b.id,
});

export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
    price: 109.95,
    description: 'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg',
    rating: { rate: 3.9, count: 120 },
  },
  {
    id: 2,
    title: 'Mens Casual Premium Slim Fit T-Shirts',
    price: 22.3,
    description: 'Slim-fitting style, contrast raglan long sleeve, three-button henley placket, light weight & soft fabric.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg',
    rating: { rate: 4.1, count: 259 },
  },
  {
    id: 3,
    title: 'Solid Gold Petite Micropave Ring',
    price: 168.0,
    description: 'Satisfaction Guaranteed. Return or exchange any order within 30 days.',
    category: 'jewelery',
    image: 'https://fakestoreapi.com/img/61sbMiUnoGL._AC_UL640_QL65_ML3_.jpg',
    rating: { rate: 3.9, count: 70 },
  },
  {
    id: 4,
    title: 'WD 2TB Elements Portable External Hard Drive - USB 3.0',
    price: 64.0,
    description: 'USB 3.0 and USB 2.0 Compatibility. Fast data transfers. Improve PC Performance.',
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/61IBBVJvSDL._AC_SY879_.jpg',
    rating: { rate: 4.6, count: 400 },
  },
  {
    id: 5,
    title: 'Samsung 49-Inch CHG90 144Hz Curved Gaming Monitor',
    price: 999.99,
    description: '49 INCH SUPER ULTRAWIDE 32:9 CURVED GAMING MONITOR with dual 27 inch screen side by side.',
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/81Zt42ioCgL._AC_SX679_.jpg',
    rating: { rate: 4.4, count: 140 },
  },
  {
    id: 6,
    title: 'BIYLACLESEN Women 3-in-1 Snowboard Jacket Winter Coats',
    price: 56.99,
    description: 'Detachable liner fabric: Warm fleece liner, windproof and water-repellent shell.',
    category: "women's clothing",
    image: 'https://fakestoreapi.com/img/51Y5NI-I5jL._AC_UX679_.jpg',
    rating: { rate: 4.2, count: 235 },
  },
];

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ simulateError = false, useFallback = false } = {}, { rejectWithValue }) => {
    try {
      if (simulateError) {
        throw new Error('Simulated Fake Store API failure (503 Service Unavailable).');
      }
      if (useFallback) {
        await new Promise((r) => setTimeout(r, 350));
        return { items: FALLBACK_PRODUCTS, source: 'fallback' };
      }
      const response = await fetch('https://fakestoreapi.com/products');
      if (!response.ok) {
        throw new Error(`Fake Store API returned HTTP ${response.status}`);
      }
      const data = await response.json();
      return { items: data, source: 'fakestoreapi' };
    } catch (err) {
      return rejectWithValue(err.message || 'Unable to fetch products.');
    }
  }
);

const savedPrefs = loadFromStorage(STORAGE_KEYS.PREFS, {
  search: '',
  category: 'all',
  sortBy: 'featured',
  maxPrice: 1200,
});

const initialState = productsAdapter.getInitialState({
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  source: null,
  filters: savedPrefs,
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.filters.search = action.payload;
    },
    setSelectedCategory(state, action) {
      state.filters.category = action.payload;
    },
    setSortBy(state, action) {
      state.filters.sortBy = action.payload;
    },
    setMaxPrice(state, action) {
      state.filters.maxPrice = Number(action.payload);
    },
    resetFilters(state) {
      state.filters = {
        search: '',
        category: 'all',
        sortBy: 'featured',
        maxPrice: 1200,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.source = action.payload.source;
        productsAdapter.setAll(state, action.payload.items);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Failed to fetch products.';
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  setMaxPrice,
  resetFilters,
} = productsSlice.actions;

export const selectProductsState = (state) => state.products;
export const selectProductFilters = (state) => state.products.filters;

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectIds: selectProductIds,
} = productsAdapter.getSelectors((state) => state.products);

export const selectCategories = createSelector([selectAllProducts], (products) => {
  const unique = new Set(products.map((p) => p.category));
  return ['all', ...Array.from(unique)];
});

export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectProductFilters],
  (products, filters) => {
    const query = filters.search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) {
        return false;
      }
      if (product.price > filters.maxPrice) {
        return false;
      }
      if (query) {
        const matchesTitle = product.title.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        const matchesCat = product.category.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesCat) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (filters.sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === 'rating-desc') {
      sorted.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
    }
    return sorted;
  }
);

export default productsSlice.reducer;
