import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Public pages
import HomePage from './pages/HomePage';
import ShopPage from './pages/shop/ShopPage';
import ProductDetailPage from './pages/shop/ProductDetailPage';
import CustomBuilderPage from './pages/builder/CustomBuilderPage';
import RecommendationPage from './pages/shop/RecommendationPage';
import AboutPage from './pages/AboutPage';
import SupportPage from './pages/SupportPage';
import CartPage from './pages/shop/CartPage';
import CheckoutPage from './pages/shop/CheckoutPage';
import OrderSuccessPage from './pages/shop/OrderSuccessPage';
import PolicyPage from './pages/shop/PolicyPage';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Customer pages
import ProfilePage from './pages/ProfilePage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import WishlistPage from './pages/WishlistPage';
import InboxPage from './pages/InboxPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminIngredients from './pages/admin/AdminIngredients';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminBuilderOptions from './pages/admin/AdminBuilderOptions';
import AdminReviews from './pages/admin/AdminReviews';
import AdminSettings from './pages/admin/AdminSettings';
import AdminSupport from './pages/admin/AdminSupport';

// ─── Route Guards ─────────────────────────────────────────────────────────────

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/" replace /> : children;
};

// Wrapper that adds Navbar + Footer around a page
const WithLayout = ({ children }) => (
  <>
    <Navbar />
    <main>{children}</main>
    <Footer />
  </>
);

// Admin pages have their own full-screen layout (AdminLayout with sidebar)
// No wrapper needed here — each page renders AdminLayout internally

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/"               element={<WithLayout><HomePage /></WithLayout>} />
      <Route path="/shop"           element={<WithLayout><ShopPage /></WithLayout>} />
      <Route path="/shop/:id"       element={<WithLayout><ProductDetailPage /></WithLayout>} />
      <Route path="/custom-builder" element={<WithLayout><CustomBuilderPage /></WithLayout>} />
      <Route path="/skin-quiz"      element={<WithLayout><RecommendationPage /></WithLayout>} />
      <Route path="/about"          element={<WithLayout><AboutPage /></WithLayout>} />
      <Route path="/support"        element={<WithLayout><SupportPage /></WithLayout>} />
      <Route path="/policy"         element={<WithLayout><PolicyPage /></WithLayout>} />

      {/* Auth (no layout) */}
      <Route path="/login"           element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register"        element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />

      {/* Protected customer pages */}
      <Route path="/cart"                   element={<ProtectedRoute><WithLayout><CartPage /></WithLayout></ProtectedRoute>} />
      <Route path="/checkout"               element={<ProtectedRoute><WithLayout><CheckoutPage /></WithLayout></ProtectedRoute>} />
      <Route path="/order-success/:orderId" element={<ProtectedRoute><WithLayout><OrderSuccessPage /></WithLayout></ProtectedRoute>} />
      <Route path="/profile"                element={<ProtectedRoute><WithLayout><ProfilePage /></WithLayout></ProtectedRoute>} />
      <Route path="/orders"                 element={<ProtectedRoute><WithLayout><OrdersPage /></WithLayout></ProtectedRoute>} />
      <Route path="/orders/:id"             element={<ProtectedRoute><WithLayout><OrderDetailPage /></WithLayout></ProtectedRoute>} />
      <Route path="/wishlist"               element={<ProtectedRoute><WithLayout><WishlistPage /></WithLayout></ProtectedRoute>} />
      <Route path="/inbox"                  element={<ProtectedRoute><WithLayout><InboxPage /></WithLayout></ProtectedRoute>} />

      {/* Admin pages — each page renders its own AdminLayout with sidebar */}
      <Route path="/admin"                   element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/products"          element={<AdminRoute><AdminProducts /></AdminRoute>} />
      <Route path="/admin/products/new"      element={<AdminRoute><AdminProductForm /></AdminRoute>} />
      <Route path="/admin/products/:id/edit" element={<AdminRoute><AdminProductForm /></AdminRoute>} />
      <Route path="/admin/orders"            element={<AdminRoute><AdminOrders /></AdminRoute>} />
      <Route path="/admin/users"             element={<AdminRoute><AdminUsers /></AdminRoute>} />
      <Route path="/admin/reviews"           element={<AdminRoute><AdminReviews /></AdminRoute>} />
      <Route path="/admin/settings"          element={<AdminRoute><AdminSettings /></AdminRoute>} />
      <Route path="/admin/ingredients"       element={<AdminRoute><AdminIngredients /></AdminRoute>} />
      <Route path="/admin/builder"           element={<AdminRoute><AdminBuilderOptions /></AdminRoute>} />
      <Route path="/admin/support"           element={<AdminRoute><AdminSupport /></AdminRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
