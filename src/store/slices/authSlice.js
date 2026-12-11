import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, name }, { rejectWithValue }) => {
    await new Promise((r) => setTimeout(r, 450));
    if (!email || !email.includes('@')) {
      return rejectWithValue('Please enter a valid email address.');
    }
    if (!password || password.length < 4) {
      return rejectWithValue('Password must be at least 4 characters.');
    }
    const displayName = name?.trim() || email.split('@')[0];
    const token = btoa(
      JSON.stringify({ sub: email, name: displayName, iat: Date.now() })
    );
    return {
      user: { email, name: displayName },
      token: `eyJhbGciOiJIUzI1NiJ9.${token}.sim`,
    };
  }
);

const savedAuth = loadFromStorage(STORAGE_KEYS.AUTH, {
  user: null,
  token: null,
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: savedAuth.user || null,
    token: savedAuth.token || null,
    status: 'idle',
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'Login failed.';
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user && state.auth.token);

export default authSlice.reducer;
