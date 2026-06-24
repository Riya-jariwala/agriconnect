import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import LandingPage   from './pages/LandingPage';
import LoginPage     from './pages/auth/LoginPage';
import RegisterPage  from './pages/auth/RegisterPage';

// Farmer Pages
import FarmerDashboard   from './pages/farmer/FarmerDashboard';
import FarmerCrops       from './pages/farmer/FarmerCrops';
import FarmerOrders      from './pages/farmer/FarmerOrders';
import FarmerTransport   from './pages/farmer/FarmerTransport';
import FarmerChat        from './pages/farmer/FarmerChat';
import FarmerProfile     from './pages/farmer/FarmerProfile';

// Retailer Pages
import RetailerDashboard from './pages/retailer/RetailerDashboard';
import RetailerMarket    from './pages/retailer/RetailerMarket';
import RetailerOrders    from './pages/retailer/RetailerOrders';
import RetailerTransport from './pages/retailer/RetailerTransport';
import RetailerChat      from './pages/retailer/RetailerChat';
import RetailerProfile   from './pages/retailer/RetailerProfile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers     from './pages/admin/AdminUsers';
import AdminCrops     from './pages/admin/AdminCrops';
import AdminOrders    from './pages/admin/AdminOrders';

// 404
import NotFound from './pages/NotFound';

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* ── Public Routes ───────────────────────────── */}
          <Route path="/"        element={<LandingPage />} />
          <Route path="/login"   element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* ── Farmer Routes ───────────────────────────── */}
          <Route path="/farmer/dashboard"  element={<ProtectedRoute allowedRoles={['farmer']}><FarmerDashboard /></ProtectedRoute>} />
          <Route path="/farmer/crops"      element={<ProtectedRoute allowedRoles={['farmer']}><FarmerCrops /></ProtectedRoute>} />
          <Route path="/farmer/orders"     element={<ProtectedRoute allowedRoles={['farmer']}><FarmerOrders /></ProtectedRoute>} />
          <Route path="/farmer/transport"  element={<ProtectedRoute allowedRoles={['farmer']}><FarmerTransport /></ProtectedRoute>} />
          <Route path="/farmer/chat"       element={<ProtectedRoute allowedRoles={['farmer']}><FarmerChat /></ProtectedRoute>} />
          <Route path="/farmer/profile"    element={<ProtectedRoute allowedRoles={['farmer']}><FarmerProfile /></ProtectedRoute>} />

          {/* ── Retailer Routes ─────────────────────────── */}
          <Route path="/retailer/dashboard"  element={<ProtectedRoute allowedRoles={['retailer']}><RetailerDashboard /></ProtectedRoute>} />
          <Route path="/retailer/market"     element={<ProtectedRoute allowedRoles={['retailer']}><RetailerMarket /></ProtectedRoute>} />
          <Route path="/retailer/orders"     element={<ProtectedRoute allowedRoles={['retailer']}><RetailerOrders /></ProtectedRoute>} />
          <Route path="/retailer/transport"  element={<ProtectedRoute allowedRoles={['retailer']}><RetailerTransport /></ProtectedRoute>} />
          <Route path="/retailer/chat"       element={<ProtectedRoute allowedRoles={['retailer']}><RetailerChat /></ProtectedRoute>} />
          <Route path="/retailer/profile"    element={<ProtectedRoute allowedRoles={['retailer']}><RetailerProfile /></ProtectedRoute>} />

          {/* ── Admin Routes ────────────────────────────── */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users"     element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/crops"     element={<ProtectedRoute allowedRoles={['admin']}><AdminCrops /></ProtectedRoute>} />
          <Route path="/admin/orders"    element={<ProtectedRoute allowedRoles={['admin']}><AdminOrders /></ProtectedRoute>} />

          {/* ── 404 ─────────────────────────────────────── */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </AuthProvider>
  );
};

export default App;
