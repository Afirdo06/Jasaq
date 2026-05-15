/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, createContext, useContext, useEffect } from 'react';
import { User } from './types';

// Pages
import Home from './pages/public/Home';
import BrowseServices from './pages/public/BrowseServices';
import ServiceDetail from './pages/public/ServiceDetail';
import Checkout from './pages/public/Checkout';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import BuyerDashboard from './pages/buyer/BuyerDashboard';
import BecomeSeller from './pages/buyer/BecomeSeller';
import SellerDashboard from './pages/seller/SellerDashboard';
import CreateService from './pages/seller/CreateService';
import Wallet from './pages/seller/Wallet';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import Chat from './pages/shared/Chat';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

interface AppContextType {
  user: User | null;
  login: (email: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

function AppContent() {
  const { user, isLoading } = useApp();
  
  if (isLoading) return <div className="h-screen flex items-center justify-center font-heading text-xl">JASAQ...</div>;

  const isAdminLogin = window.location.pathname === '/admin/login';

  return (
    <div className="flex flex-col min-h-screen">
      {!isAdminLogin && <Navbar />}
      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<BrowseServices />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/chat/:userId" element={user ? <Chat /> : <Navigate to="/login" />} />
          <Route path="/buyer/messages" element={user ? <Chat /> : <Navigate to="/login" />} />
          <Route path="/seller/messages" element={user ? <Chat /> : <Navigate to="/login" />} />
          <Route path="/checkout/:serviceId" element={<Checkout />} />
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/admin/login" element={user?.role === 'admin' ? <Navigate to="/admin" /> : <AdminLogin />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

          {/* Guarded Routes */}
          <Route 
            path="/buyer/*" 
            element={user?.role === 'buyer' ? <BuyerDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/buyer/become-seller" 
            element={user?.role === 'buyer' ? <BecomeSeller /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/seller/*" 
            element={user?.role === 'seller' ? <SellerDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/seller/services/create" 
            element={user?.role === 'seller' ? <CreateService /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/seller/wallet" 
            element={user?.role === 'seller' ? <Wallet /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/*" 
            element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/admin/login" />} 
          />
        </Routes>
      </main>
      {!isAdminLogin && <Footer />}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for persisted user
    const savedUser = localStorage.getItem('jasaq_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setUser(data);
      localStorage.setItem('jasaq_user', JSON.stringify(data));
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('jasaq_user');
  };

  return (
    <AppContext.Provider value={{ user, login, logout, isLoading }}>
      <Router>
        <AppContent />
      </Router>
    </AppContext.Provider>
  );
}
