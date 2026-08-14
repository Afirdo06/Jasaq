import { Navigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { ReactNode } from 'react';

export default function BuyerRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useApp();

  if (isLoading) return null;

  if (!user || user.role !== 'buyer') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
