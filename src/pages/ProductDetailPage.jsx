import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, ShoppingCart, Star, CheckCircle2 } from 'lucide-react';
import {
  fetchProducts,
  selectProductById,
  selectProductsState,
} from '../store/slices/productsSlice';
import { addToCart, selectCartItems } from '../store/slices/cartSlice';

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { status } = useSelector(selectProductsState);
  const product = useSelector((state) => selectProductById(state, Number(id)));
  const cartItems = useSelector(selectCartItems);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  if (status === 'loading') {
    return (
      <div className="container page-wrap">
        <div className="state-box">Loading product details...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container page-wrap">
        <div className="state-box">
          <h3>Product not found</h3>
          <Link to="/" className="btn btn-primary">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const inCart = cartItems.find((i) => i.id === product.id);

  return (
    <div className="container page-wrap">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <div className="detail-card">
        <div className="detail-image">
          <img src={product.image} alt={product.title} />
        </div>
        <div className="detail-body">
          <span className="product-cat">{product.category}</span>
          <h1>{product.title}</h1>
          <div className="product-rating">
            <Star size={16} fill="#f59e0b" color="#f59e0b" />
            <strong>{product.rating?.rate ?? '4.5'}</strong>
            <span className="muted">({product.rating?.count ?? 100} reviews)</span>
          </div>
          <div className="detail-price">${product.price.toFixed(2)}</div>
          <p className="detail-desc">{product.description}</p>

          <div className="detail-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => dispatch(addToCart(product))}
            >
              <ShoppingCart size={18} /> Add to Cart
            </button>
            {inCart && (
              <Link to="/cart" className="btn btn-secondary">
                <CheckCircle2 size={16} /> In Cart ({inCart.quantity}) — View Cart
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
