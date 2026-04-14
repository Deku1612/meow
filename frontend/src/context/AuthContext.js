import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI, messageAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

const initialState = {
  user: (() => { try { return JSON.parse(localStorage.getItem('ke_user')); } catch { return null; } })(),
  token: localStorage.getItem('ke_token') || null,
  loading: true,
  isAuthenticated: !!localStorage.getItem('ke_token'),
  unreadMessages: 0,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'LOGIN_SUCCESS':
      localStorage.setItem('ke_token', action.payload.token);
      localStorage.setItem('ke_user', JSON.stringify(action.payload.user));
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
      };
    case 'LOGOUT':
      localStorage.removeItem('ke_token');
      localStorage.removeItem('ke_user');
      return { ...state, user: null, token: null, isAuthenticated: false, loading: false };
    case 'UPDATE_USER':
      localStorage.setItem('ke_user', JSON.stringify(action.payload));
      return { ...state, user: action.payload };
    case 'SET_UNREAD_MESSAGES':
      return { ...state, unreadMessages: action.payload };
    case 'DONE_LOADING':
      return { ...state, loading: false };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Refresh user data on mount if token exists
  useEffect(() => {
    if (state.token) {
      Promise.all([
        authAPI.getMe(),
        messageAPI.getMy().catch(() => ({ data: { unreadCount: 0 } }))
      ]).then(([userRes, msgRes]) => {
        dispatch({ type: 'UPDATE_USER', payload: userRes.data.user });
        dispatch({ type: 'SET_UNREAD_MESSAGES', payload: msgRes.data.unreadCount || 0 });
      }).catch(() => {
        dispatch({ type: 'LOGOUT' });
      }).finally(() => {
        dispatch({ type: 'DONE_LOADING' });
      });
    } else {
      dispatch({ type: 'DONE_LOADING' });
    }
  }, []); // eslint-disable-line

  // login() is used by LoginPage directly
  const login = async (email, password) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const res = await authAPI.login({ email, password });
      dispatch({ type: 'LOGIN_SUCCESS', payload: res.data });
      toast.success(`Welcome back, ${res.data.user.name}! 🌸`);
      return { success: true, user: res.data.user };
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      const msg = err.response?.data?.message || 'Login failed';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    toast.success('Logged out successfully');
  };

  const updateUser = (userData) => {
    dispatch({ type: 'UPDATE_USER', payload: userData });
  };

  const updateUnreadMessages = (count) => {
    dispatch({ type: 'SET_UNREAD_MESSAGES', payload: count });
  };

  // Convenience: directly set token + user (used by RegisterPage after OTP verify)
  const loginDirect = (token, userData) => {
    dispatch({ type: 'LOGIN_SUCCESS', payload: { token, user: userData } });
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      isAdmin: state.user?.role === 'admin',
      login,
      logout,
      updateUser,
      updateUnreadMessages,
      loginDirect,
      dispatch,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
