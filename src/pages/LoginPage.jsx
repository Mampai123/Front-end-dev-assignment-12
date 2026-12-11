import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, LogIn, Loader2, Sparkles } from 'lucide-react';
import {
  clearAuthError,
  loginUser,
  selectAuth,
  selectIsAuthenticated,
} from '../store/slices/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error } = useSelector(selectAuth);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const [name, setName] = useState('Aishiki Banerjee');
  const [email, setEmail] = useState('aishiki@example.com');
  const [password, setPassword] = useState('demo1234');

  const redirectTo = location.state?.from || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ name, email, password }));
  };

  return (
    <div className="container auth-wrap">
      <div className="auth-card">
        <div className="auth-badge">
          <Lock size={22} />
        </div>
        <h1>Sign in to NovaCart</h1>
        <p className="muted">
          Simulated Redux Toolkit authentication required for Checkout and Order History.
        </p>

        {error && <div className="field-error-box">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 4 characters"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? (
              <>
                <Loader2 size={16} className="spin" /> Authenticating...
              </>
            ) : (
              <>
                <LogIn size={16} /> Sign In
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={() => {
              setName('Aishiki Banerjee');
              setEmail('aishiki@example.com');
              setPassword('demo1234');
            }}
          >
            <Sparkles size={15} /> Fill Demo Credentials
          </button>
        </form>
      </div>
    </div>
  );
}
