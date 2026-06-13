import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicRoute from './components/common/PublicRoute';
import SiteLayout from './components/layout/SiteLayout';

// Pages Publiques
import SplashScreen from './pages/public/SplashScreen';
import Onboarding from './pages/public/Onboarding';
import Welcome from './pages/public/Welcome';
import Register from './pages/public/Register';
import Login from './pages/public/Login';
import Blog from './pages/public/Blog';
import Docs from './pages/public/Docs';
import Pricing from './pages/public/Pricing';
import Reviews from './pages/public/Reviews';
import Contact from './pages/public/Contact';

// Pages Client
import Dashboard from './pages/clients/Dashboard';
import CreateDelivery from './pages/clients/CreateDelivery';
import DriversList from './pages/clients/DriversList';
import OrderConfirmation from './pages/clients/OrderConfirmation';
import DeliveryTracking from './pages/clients/DeliveryTracking';
import MyOrders from './pages/clients/MyOrders';
import Rating from './pages/clients/rating';
import Profile from './pages/clients/Profile';
import DriverProfilePage from './pages/clients/DriverProfilePage';
import Notifications from './pages/clients/Notifications';

// Pages Driver
import DriverDashboard from './pages/driver/Dashboard';
import IncomingRequests from './pages/driver/IncomingRequests';
import ActiveDelivery from './pages/driver/ActiveDelivery';
import Earnings from './pages/driver/Earnings';
import DriverProfile from './pages/driver/Profile';
import PerformanceStats from './pages/driver/PerformanceStats';

// Pages Admin
import AdminDashboard from './pages/admin/Dashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageCategories from './pages/admin/ManageCategories';
import ManageOrders from './pages/admin/ManageOrders';
import ManageBlogs from './pages/admin/ManageBlogs';
import AdminSettings from './pages/admin/Settings';
import AdminNotifications from './pages/admin/AdminNotifications';

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<PublicRoute><SplashScreen /></PublicRoute>} />
          <Route path="/onboarding" element={<PublicRoute><Onboarding /></PublicRoute>} />
          <Route path="/welcome" element={<PublicRoute><Welcome /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/blog" element={<PublicRoute><Blog /></PublicRoute>} />
          <Route path="/docs" element={<PublicRoute><Docs /></PublicRoute>} />
          <Route path="/pricing" element={<PublicRoute><Pricing /></PublicRoute>} />
          <Route path="/reviews" element={<PublicRoute><Reviews /></PublicRoute>} />
          <Route path="/contact" element={<PublicRoute><Contact /></PublicRoute>} />

          <Route path="/client/dashboard" element={<ProtectedRoute role="client"><Dashboard /></ProtectedRoute>} />
          <Route path="/client/create-delivery" element={<ProtectedRoute role="client"><CreateDelivery /></ProtectedRoute>} />
          <Route path="/client/drivers" element={<ProtectedRoute role="client"><DriversList /></ProtectedRoute>} />
          <Route path="/client/order-confirmation" element={<ProtectedRoute role="client"><OrderConfirmation /></ProtectedRoute>} />
          <Route path="/client/tracking/:deliveryId" element={<ProtectedRoute role="client"><DeliveryTracking /></ProtectedRoute>} />
          <Route path="/client/my-orders" element={<ProtectedRoute role="client"><MyOrders /></ProtectedRoute>} />
          <Route path="/client/rating/:orderId" element={<ProtectedRoute role="client"><Rating /></ProtectedRoute>} />
          <Route path="/client/profile" element={<ProtectedRoute role="client"><Profile /></ProtectedRoute>} />
          <Route path="/client/driver-profile/:driverId" element={<ProtectedRoute role="client"><DriverProfilePage /></ProtectedRoute>} />
          <Route path="/client/notifications" element={<ProtectedRoute role="client"><Notifications /></ProtectedRoute>} />

          <Route path="/driver/dashboard" element={<ProtectedRoute role="driver"><DriverDashboard /></ProtectedRoute>} />
          <Route path="/driver/requests" element={<ProtectedRoute role="driver"><IncomingRequests /></ProtectedRoute>} />
          <Route path="/driver/active-delivery/:deliveryId" element={<ProtectedRoute role="driver"><ActiveDelivery /></ProtectedRoute>} />
          <Route path="/driver/earnings" element={<ProtectedRoute role="driver"><Earnings /></ProtectedRoute>} />
          <Route path="/driver/profile" element={<ProtectedRoute role="driver"><DriverProfile /></ProtectedRoute>} />
          <Route path="/driver/stats" element={<ProtectedRoute role="driver"><PerformanceStats /></ProtectedRoute>} />

          <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute role="admin"><ManageUsers /></ProtectedRoute>} />
          <Route path="/admin/categories" element={<ProtectedRoute role="admin"><ManageCategories /></ProtectedRoute>} />
          <Route path="/admin/blog" element={<ProtectedRoute role="admin"><ManageBlogs /></ProtectedRoute>} />
          <Route path="/admin/orders" element={<ProtectedRoute role="admin"><ManageOrders /></ProtectedRoute>} />
          <Route path="/admin/notifications" element={<ProtectedRoute role="admin"><AdminNotifications /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute role="admin"><AdminSettings /></ProtectedRoute>} />
        </Route>

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
