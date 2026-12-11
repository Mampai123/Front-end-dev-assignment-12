import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck, CreditCard, Loader2 } from 'lucide-react';
import { selectAuth } from '../store/slices/authSlice';
import { selectCartItems, selectCartTotals } from '../store/slices/cartSlice';
import {
  selectOrderError,
  selectOrderStatus,
  submitOrder,
} from '../store/slices/ordersSlice';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(selectAuth);
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const orderStatus = useSelector(selectOrderStatus);
  const orderError = useSelector(selectOrderError);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    address: '42 Park Street',
    city: 'Kolkata',
    postalCode: '700016',
  });
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [validationError, setValidationError] = useState('');

  if (items.length === 0) {
    return (
      <div className="container page-wrap">
        <div className="state-box">
          <h3>No items in cart to checkout</h3>
          <Link to="/" className="btn btn-primary">
            Return to Shop
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!shipping.fullName.trim() || !shipping.address.trim() || !shipping.city.trim()) {
      setValidationError('Please complete all required shipping fields.');
      return;
    }
    setValidationError('');

    const resultAction = await dispatch(
      submitOrder({
        items,
        totals,
        shipping,
        paymentMethod,
        user,
      })
    );

    if (submitOrder.fulfilled.match(resultAction)) {
      navigate('/orders', { state: { confirmedOrderId: resultAction.payload.id } });
    }
  };

  return (
    <div className="container page-wrap">
      <div className="page-header-row">
        <h1>Protected Checkout</h1>
        <span className="secure-pill">
          <ShieldCheck size={16} /> Authenticated Session
        </span>
      </div>

      <div className="cart-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Shipping &amp; Payment Details</h2>

          {(validationError || orderError) && (
            <div className="field-error-box">{validationError || orderError}</div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="fullName">Full Name *</label>
              <input
                id="fullName"
                value={shipping.fullName}
                onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                type="email"
                value={shipping.email}
                onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
              />
            </div>

            <div className="form-group span-2">
              <label htmlFor="address">Street Address *</label>
              <input
                id="address"
                value={shipping.address}
                onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="city">City *</label>
              <input
                id="city"
                value={shipping.city}
                onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="postalCode">Postal Code</label>
              <input
                id="postalCode"
                value={shipping.postalCode}
                onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
              />
            </div>
          </div>

          <div className="payment-methods">
            <h3>Payment Method</h3>
            <div className="payment-options">
              {['Card', 'UPI', 'Cash on Delivery'].map((method) => (
                <label
                  key={method}
                  className={`payment-option ${paymentMethod === method ? 'active' : ''}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <CreditCard size={15} />
                  <span>{method}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={orderStatus === 'loading'}
          >
            {orderStatus === 'loading' ? (
              <>
                <Loader2 size={17} className="spin" /> Placing Order...
              </>
            ) : (
              `Place Order ($${totals.finalPrice.toFixed(2)})`
            )}
          </button>
        </form>

        <aside className="summary-card">
          <h2>Items ({totals.itemCount})</h2>
          <div className="checkout-items">
            {items.map((item) => (
              <div key={item.id} className="checkout-item-row">
                <span>
                  {item.title.slice(0, 32)}
                  {item.title.length > 32 ? '...' : ''} × {item.quantity}
                </span>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
          </div>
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
              <span>Total</span>
              <span>${totals.finalPrice.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
