import { createContext, useContext } from 'react';
import type { User } from '../types';

export interface AppContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { name: string; username: string; email: string; password: string; password_confirmation?: string; role?: 'buyer' | 'seller' }) => Promise<User>;
  logout: () => void;
  updateProfile: (data: FormData) => Promise<User>;
  refreshUser: () => Promise<void>;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

export { AppContext };

