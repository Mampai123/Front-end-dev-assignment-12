import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingBag,
  ShoppingCart,
  PackageCheck,
  LogIn,
  LogOut,
  Activity,
  User,
} from 'lucide-react';
import { selectCartCount } from '../store/slices/cartSlice';
import { logout, selectAuth, selectIsAuthenticated } from '../store/slices/authSlice';

export default function Navbar({ onToggleInspector, inspectorOpen }) {
  const dispatch = useDispatch();
  const cartCount = useSelector(selectCartCount);
  const { user } = useSelector(selectAuth);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  return (
    <header className="top-nav">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <ShoppingBag size={20} />
          </div>
          <div>
            <span className="brand-title">NovaCart</span>
            <span className="brand-sub">Redux Toolkit Storefront</span>
          </div>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Shop
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            <PackageCheck size={16} /> Orders
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            <ShoppingCart size={16} /> Cart
            {cartCount > 0 && <span className="badge-pill">{cartCount}</span>}
          </NavLink>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`btn btn-sm ${inspectorOpen ? 'btn-primary' : 'btn-ghost'}`}
            onClick={onToggleInspector}
            title="Inspect Redux Middleware & Analytics"
          >
            <Activity size={15} /> Redux Log
          </button>

          {isAuthenticated ? (
            <div className="user-pill">
              <User size={15} />
              <span>{user.name}</span>
              <button
                type="button"
                className="logout-btn"
                onClick={() => dispatch(logout())}
                title="Sign out"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-sm btn-primary">
              <LogIn size={15} /> Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
