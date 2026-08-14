import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { UserRole } from '../../types';

export default function RoleGuard({
  userRole,
  allowed,
  children,
  redirectTo = '/login',
}: {
  userRole: UserRole | undefined;
  allowed: UserRole[];
  children: ReactNode;
  redirectTo?: string;
}) {
  if (!userRole) return <Navigate to={redirectTo} replace />;
  if (!allowed.includes(userRole)) return <Navigate to={redirectTo} replace />;
  return <>{children}</>;
}

