import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { NotificationProvider } from './context/NotificationContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import RestaurantMenuPage from './pages/RestaurantMenuPage';
import CartCheckoutPage from './pages/CartCheckoutPage';
import MyOrdersPage from './pages/MyOrdersPage';
import AIGenieAssistantPage from './pages/AIGenieAssistantPage';
import AdminPortalPage from './pages/AdminPortalPage';
import AILabPage from './pages/AILabPage';

// Simple Route Protection Middleware
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'restaurant' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
};

function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <CartProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<LoginPage isSignup={true} />} />

              {/* Protected Customer Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <DashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/restaurant/:id" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <RestaurantMenuPage />
                </ProtectedRoute>
              } />
              <Route path="/cart" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CartCheckoutPage />
                </ProtectedRoute>
              } />
              <Route path="/orders" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <MyOrdersPage />
                </ProtectedRoute>
              } />
              <Route path="/assistant" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <AIGenieAssistantPage />
                </ProtectedRoute>
              } />

              {/* Protected Restaurant/Owner Routes */}
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['restaurant', 'admin']}>
                  <AdminPortalPage />
                </ProtectedRoute>
              } />
              <Route path="/ai-lab" element={
                <ProtectedRoute allowedRoles={['restaurant', 'admin']}>
                  <AILabPage />
                </ProtectedRoute>
              } />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </CartProvider>
      </AuthProvider>
    </NotificationProvider>
  );
}

export default App;
