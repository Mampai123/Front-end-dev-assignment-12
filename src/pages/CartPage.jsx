import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  Tag,
  ArrowRight,
  X,
} from 'lucide-react';
import {
  applyPromoCode,
  clearCart,
  clearPromoCode,
  removeFromCart,
  selectCartItems,
  selectCartPromoCode,
  selectCartPromoError,
  selectCartTotals,
  updateQuantity,
} from '../store/slices/cartSlice';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const promoCode = useSelector(selectCartPromoCode);
  const promoError = useSelector(selectCartPromoError);
  const [couponInput, setCouponInput] = useState(promoCode);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    dispatch(applyPromoCode(couponInput));
  };

  if (items.length === 0) {
    return (
      <div className="container page-wrap">
        <div className="state-box">
          <ShoppingCart size={42} className="muted" />
          <h3>Your cart is empty</h3>
          <p>Browse our catalog and add items — your cart persists across browser refreshes.</p>
          <Link to="/" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-wrap">
      <div className="page-header-row">
        <h1>Shopping Cart ({totals.itemCount} items)</h1>
        <button
          type="button"
          className="btn btn-danger-ghost btn-sm"
          onClick={() => dispatch(clearCart())}
        >
          <Trash2 size={15} /> Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items-list">
          {items.map((item) => (
            <div key={item.id} className="cart-row">
              <img src={item.image} alt={item.title} className="cart-thumb" />
              <div className="cart-row-info">
                <Link to={`/product/${item.id}`} className="cart-title">
                  {item.title}
                </Link>
                <span className="product-cat">{item.category}</span>
                <div className="cart-unit-price">${item.price.toFixed(2)} each</div>
              </div>

              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() =>
                    dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                  }
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                  }
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <div className="cart-line-total">
                ${(item.price * item.quantity).toFixed(2)}
              </div>

              <button
                type="button"
                className="icon-btn danger"
                onClick={() => dispatch(removeFromCart(item.id))}
                aria-label="Remove item"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <aside className="summary-card">
          <h2>Order Summary</h2>

          <form className="coupon-form" onSubmit={handleApplyCoupon}>
            <div className="coupon-input-wrap">
              <Tag size={15} />
              <input
                type="text"
                placeholder="Coupon (SAVE10 or VIP20)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-secondary btn-sm">
              Apply
            </button>
          </form>

          {promoError && <p className="field-error">{promoError}</p>}
          {promoCode && (
            <div className="applied-promo">
              <span>
                Coupon <strong>{promoCode}</strong> applied ({Math.round(totals.discountRate * 100)}% off)
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  dispatch(clearPromoCode());
                  setCouponInput('');
                }}
              >
                <X size={13} />
              </button>
            </div>
          )}

          <div className="summary-lines">
            <div>
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            <div>
              <span>Discount</span>
              <span className="discount-val">-${totals.discount.toFixed(2)}</span>
            </div>
            <div>
              <span>Tax (8% GST)</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="summary-total">
              <span>Final Price</span>
              <span>${totals.finalPrice.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout <ArrowRight size={17} />
          </button>
        </aside>
      </div>
    </div>
  );
}
