import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  Star,
  ShoppingCart,
  Loader2,
  AlertTriangle,
  RotateCcw,
  PackageX,
  WifiOff,
} from 'lucide-react';
import {
  fetchProducts,
  resetFilters,
  selectCategories,
  selectFilteredProducts,
  selectProductFilters,
  selectProductsState,
  setMaxPrice,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
} from '../store/slices/productsSlice';
import { addToCart } from '../store/slices/cartSlice';

export default function ShopPage() {
  const dispatch = useDispatch();
  const { status, error, source } = useSelector(selectProductsState);
  const filters = useSelector(selectProductFilters);
  const categories = useSelector(selectCategories);
  const products = useSelector(selectFilteredProducts);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  return (
    <div className="container page-wrap">
      <section className="hero-banner">
        <div>
          <h1>Curated Essentials, Powered by Redux Toolkit</h1>
          <p>
            Entity-normalized Fake Store catalog with memoized selectors, persistent cart,
            custom middleware analytics, and protected checkout.
          </p>
        </div>
        <div className="hero-controls">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => dispatch(fetchProducts())}
            disabled={status === 'loading'}
          >
            <RotateCcw size={14} /> Reload API
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => dispatch(fetchProducts({ simulateError: true }))}
            title="Test rejected async thunk & error UI"
          >
            <WifiOff size={14} /> Simulate API Error
          </button>
        </div>
      </section>

      <section className="filter-bar">
        <div className="search-field">
          <Search size={17} className="search-icon" />
          <input
            type="text"
            placeholder="Search products..."
            value={filters.search}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          />
        </div>

        <select
          value={filters.sortBy}
          onChange={(e) => dispatch(setSortBy(e.target.value))}
          aria-label="Sort products"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating-desc">Highest Rated</option>
        </select>

        <div className="price-slider">
          <label htmlFor="maxPrice">Max Price: ${filters.maxPrice}</label>
          <input
            id="maxPrice"
            type="range"
            min="20"
            max="1200"
            step="10"
            value={filters.maxPrice}
            onChange={(e) => dispatch(setMaxPrice(e.target.value))}
          />
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => dispatch(resetFilters())}
        >
          Reset
        </button>
      </section>

      <div className="category-pills">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`cat-pill ${filters.category === cat ? 'active' : ''}`}
            onClick={() => dispatch(setSelectedCategory(cat))}
          >
            {cat}
          </button>
        ))}
        {source === 'fallback' && (
          <span className="source-note">Using offline fallback catalog</span>
        )}
      </div>

      {status === 'loading' && (
        <div className="state-box">
          <Loader2 size={36} className="spin" />
          <h3>Loading catalog from Fake Store API...</h3>
          <p>Handling pending state via createAsyncThunk &amp; extraReducers.</p>
        </div>
      )}

      {status === 'failed' && (
        <div className="error-panel" role="alert">
          <div className="error-info">
            <AlertTriangle size={22} />
            <div>
              <strong>Product API Request Failed</strong>
              <p>{error}</p>
            </div>
          </div>
          <div className="error-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => dispatch(fetchProducts())}
            >
              Retry Live API
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => dispatch(fetchProducts({ useFallback: true }))}
            >
              Load Offline Fallback
            </button>
          </div>
        </div>
      )}

      {status === 'succeeded' && products.length === 0 && (
        <div className="state-box">
          <PackageX size={38} className="muted" />
          <h3>No products match your filters</h3>
          <p>Try clearing your search term or increasing the max price.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => dispatch(resetFilters())}
          >
            Reset Filters
          </button>
        </div>
      )}

      {status === 'succeeded' && products.length > 0 && (
        <section className="product-grid">
          {products.map((product) => (
            <article key={product.id} className="product-card">
              <Link to={`/product/${product.id}`} className="product-img-wrap">
                <img src={product.image} alt={product.title} loading="lazy" />
              </Link>
              <div className="product-body">
                <span className="product-cat">{product.category}</span>
                <Link to={`/product/${product.id}`} className="product-title">
                  {product.title}
                </Link>
                <div className="product-rating">
                  <Star size={14} fill="#f59e0b" color="#f59e0b" />
                  <span>{product.rating?.rate ?? '4.2'}</span>
                  <span className="muted">({product.rating?.count ?? 50})</span>
                </div>
                <div className="product-footer">
                  <span className="product-price">${product.price.toFixed(2)}</span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => dispatch(addToCart(product))}
                  >
                    <ShoppingCart size={15} /> Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
