import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle2, PackageCheck, ShoppingBag } from 'lucide-react';
import { selectLastOrder, selectOrdersHistory } from '../store/slices/ordersSlice';

export default function OrdersPage() {
  const location = useLocation();
  const orders = useSelector(selectOrdersHistory);
  const lastOrder = useSelector(selectLastOrder);
  const confirmedOrderId = location.state?.confirmedOrderId;

  const confirmedOrder =
    confirmedOrderId && (orders.find((o) => o.id === confirmedOrderId) || lastOrder);

  return (
    <div className="container page-wrap">
      {confirmedOrder && (
        <div className="confirmation-banner">
          <CheckCircle2 size={28} />
          <div>
            <h2>Order Confirmed — {confirmedOrder.id}</h2>
            <p>
              Thank you, <strong>{confirmedOrder.customer}</strong>! Your payment of{' '}
              <strong>${confirmedOrder.totals.finalPrice.toFixed(2)}</strong> via{' '}
              {confirmedOrder.paymentMethod} has been processed.
            </p>
          </div>
        </div>
      )}

      <div className="page-header-row">
        <h1>Order History ({orders.length})</h1>
        <Link to="/" className="btn btn-secondary btn-sm">
          <ShoppingBag size={15} /> Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="state-box">
          <PackageCheck size={42} className="muted" />
          <h3>No orders placed yet</h3>
          <p>Complete a checkout to see your order confirmation and history here.</p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order.id} className="order-card">
              <div className="order-card-head">
                <div>
                  <strong>{order.id}</strong>
                  <span className="muted">
                    {' '}
                    · {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
                <span className="status-confirmed">{order.status}</span>
              </div>

              <div className="order-items-mini">
                {order.items.map((item) => (
                  <div key={item.id} className="order-mini-row">
                    <span>
                      {item.title} × {item.quantity}
                    </span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="order-card-foot">
                <span className="muted">
                  Ship to: {order.shipping?.address}, {order.shipping?.city} · {order.paymentMethod}
                </span>
                <strong>Total Paid: ${order.totals.finalPrice.toFixed(2)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
