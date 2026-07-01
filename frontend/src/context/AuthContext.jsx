import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useNotification } from './NotificationContext';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useNotification();

  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/api/auth/profile');
        if (res.data?.success) {
          setUser(res.data.data);
        } else {
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Failed checking credentials:', err);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };
    checkLoggedIn();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/api/auth/login', { email, password });
      if (res.data?.success) {
        const userData = res.data.data;
        localStorage.setItem('token', userData.token);
        setUser(userData);
        showToast(`Welcome back, ${userData.name}!`);
        return true;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed', 'error');
      return false;
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const res = await api.post('/api/auth/register', { name, email, password, role });
      if (res.data?.success) {
        const userData = res.data.data;
        localStorage.setItem('token', userData.token);
        setUser(userData);
        showToast(`Account created successfully. Welcome, ${userData.name}!`);
        return true;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    showToast('Logged out successfully');
  };

  const addFavorite = async (restaurantId) => {
    try {
      const res = await api.post('/api/auth/favorites', { restaurantId });
      if (res.data?.success) {
        setUser(res.data.data);
        showToast('Added to favorites');
      }
    } catch (err) {
      showToast('Could not save favorite', 'error');
    }
  };

  const removeFavorite = async (restaurantId) => {
    try {
      const res = await api.delete('/api/auth/favorites', { data: { restaurantId } });
      if (res.data?.success) {
        setUser(res.data.data);
        showToast('Removed from favorites');
      }
    } catch (err) {
      showToast('Could not remove favorite', 'error');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, addFavorite, removeFavorite }}>
      {children}
    </AuthContext.Provider>
  );
};
