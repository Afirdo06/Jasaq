import { BrowserRouter as Router } from 'react-router-dom';
import { useState, useEffect } from 'react';
import type { User } from './types';
import { authService } from './services/auth.service';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import { AppContext, useApp } from './context/AppContext';
import AppRoutes from './routes/AppRoutes';
import ToastContainer from './components/ui/Toast';

export { useApp };

function AppContent() {
  const { user, isLoading } = useApp();

  if (isLoading) return (
    <div className="h-screen flex items-center justify-center">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 bg-brand rounded-lg flex items-center justify-center">
          <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
            <path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
            <path d="M9 2V9M9 9L15 5.5M9 9L3 5.5" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
        </div>
        <span className="font-heading font-extrabold text-ink text-lg">JASAQ</span>
      </div>
    </div>
  );


  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <AppRoutes user={user} />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const savedUser = authService.getUser();
      const hasSessionCookie = document.cookie.includes('laravel_session') || document.cookie.includes('XSRF-TOKEN');
      const shouldVerify = Boolean(savedUser || hasSessionCookie);

      if (shouldVerify) {
        const verifiedUser = await authService.checkAuth();
        setUser(verifiedUser);
      }

      setIsLoading(false);
    };

    restoreSession();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const user = await authService.login(email, password);
      setUser(user);
      return user;
    } catch (error) {
      console.error('Login failed', error);
      throw error;
    }
  };

  const register = async (data: { name: string; username: string; email: string; password: string; password_confirmation?: string; role?: 'buyer' | 'seller' }) => {
    try {
      const user = await authService.register(data);
      setUser(user);
      return user;
    } catch (error) {
      console.error('Register failed', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (data: FormData) => {
    const updated = await authService.updateProfile(data);
    setUser(updated);
    return updated;
  };

  const refreshUser = async () => {
    const verifiedUser = await authService.checkAuth();
    setUser(verifiedUser);
  };

  return (
    <AppContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      updateProfile,
      refreshUser,
      isLoading
    }}>
      <Router>
        <AppContent />
      </Router>
    </AppContext.Provider>
  );
}
