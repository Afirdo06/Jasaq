import { Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import type { User } from '../types';

const Home = lazy(() => import('../pages/public/Home'));
const BrowseServices = lazy(() => import('../pages/public/BrowseServices'));
const ServiceDetail = lazy(() => import('../pages/public/ServiceDetail'));
const Checkout = lazy(() => import('../pages/public/Checkout'));
const Login = lazy(() => import('../pages/public/Login'));
const Register = lazy(() => import('../pages/public/Register'));
const ForgotPassword = lazy(() => import('../pages/public/ForgotPassword'));
const ResetPassword = lazy(() => import('../pages/public/ResetPassword'));
const VerifyOtp = lazy(() => import('../pages/public/VerifyOtp'));

const BuyerDashboard = lazy(() => import('../pages/buyer/BuyerDashboard'));
const BecomeSeller = lazy(() => import('../pages/buyer/BecomeSeller'));
const VerifyIdentity = lazy(() => import('../pages/buyer/VerifyIdentity'));
const OrderDetail = lazy(() => import('../pages/buyer/OrderDetail'));

const Profile = lazy(() => import('../pages/Profile'));

const SellerDashboard = lazy(() => import('../pages/seller/SellerDashboard'));
const SellerServices = lazy(() => import('../pages/seller/SellerServices'));
const CreateService = lazy(() => import('../pages/seller/CreateService'));
const SellerServicesDetail = lazy(() => import('../pages/seller/SellerServicesDetail'));
const SellerOrderDetail = lazy(() => import('../pages/seller/SellerOrderDetail'));

const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const Chat = lazy(() => import('../pages/shared/Chat'));

import AdminRoute from './guards/AdminRoute';
import SellerRoute from './guards/SellerRoute';
import BuyerRoute from './guards/BuyerRoute';
import PageLoader from '../components/ui/PageLoader';

// Halaman awal sesuai peran, dipakai saat pengguna yang sudah masuk
// membuka kembali halaman login/registrasi.
function homeFor(user: User | null) {
  if (user?.role === 'admin') return '/admin';
  if (user?.role === 'seller') return '/seller/dashboard';
  return '/buyer/dashboard';
}

export default function AppRoutes({ user }: { user: User | null }) {
  const loggedInHome = homeFor(user);
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/home" element={<Home />} />
      <Route path="/services" element={<BrowseServices />} />
      <Route path="/services/:slug" element={<ServiceDetail />} />
      <Route path="/chat/:userId" element={user ? <Chat /> : <Navigate to="/login" replace />} />
      <Route path="/buyer/messages" element={user ? <Chat /> : <Navigate to="/login" replace />} />
      <Route path="/seller/messages" element={user ? <Chat /> : <Navigate to="/login" replace />} />
      <Route path="/checkout/:serviceId" element={<Checkout />} />
      <Route path="/login" element={user ? <Navigate to={loggedInHome} replace /> : <Login />} />
      <Route path="/forgot-password" element={user ? <Navigate to={loggedInHome} replace /> : <ForgotPassword />} />
      <Route path="/reset-password" element={user ? <Navigate to={loggedInHome} replace /> : <ResetPassword />} />
      {/* No login-redirect gate: a logged-in user can still land here to finish verifying. */}
      <Route path="/verify-otp" element={<VerifyOtp />} />

      <Route path="/register" element={user ? <Navigate to={loggedInHome} replace /> : <Register />} />

      {/* Guarded Routes */}
      <Route
        path="/profile"
        element={
          user ? <Profile /> : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/buyer"
        element={
          <BuyerRoute>
            <BuyerDashboard />
          </BuyerRoute>
        }
      />
      <Route
        path="/buyer/dashboard"
        element={
          <BuyerRoute>
            <BuyerDashboard />
          </BuyerRoute>
        }
      />
      <Route
        path="/buyer/orders/:orderId"
        element={
          <BuyerRoute>
            <OrderDetail />
          </BuyerRoute>
        }
      />

      <Route
        path="/buyer/become-seller"
        element={
          <BuyerRoute>
            <BecomeSeller />
          </BuyerRoute>
        }
      />

      <Route
        path="/buyer/verify-identity"
        element={
          <BuyerRoute>
            <VerifyIdentity />
          </BuyerRoute>
        }
      />

      <Route
        path="/seller"
        element={
          <SellerRoute>
            <SellerDashboard />
          </SellerRoute>
        }
      />
      <Route
        path="/seller/dashboard"
        element={
          <SellerRoute>
            <SellerDashboard />
          </SellerRoute>
        }
      />

      <Route
        path="/seller/services"
        element={
          <SellerRoute>
            <SellerServices />
          </SellerRoute>
        }
      />

      <Route
        path="/seller/services/:serviceId"
        element={
          <SellerRoute>
            <SellerServicesDetail />
          </SellerRoute>
        }
      />

      <Route
        path="/seller/services/create"
        element={
          <SellerRoute>
            <CreateService />
          </SellerRoute>
        }
      />

      <Route
        path="/seller/orders/:orderId"
        element={
          <SellerRoute>
            <SellerOrderDetail />
          </SellerRoute>
        }
      />

      {/* Halaman login admin terpisah sudah dihapus; seluruh peran masuk lewat /login. */}
      <Route path="/admin/login" element={<Navigate to={user ? '/admin' : '/login'} replace />} />

      <Route
        path="/admin/*"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />
      </Routes>
    </Suspense>
  );
}
