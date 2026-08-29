import type { UserRole } from './auth';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar: string;
  bio?: string;
  isActive: boolean;
  createdAt: string;
  email_verified_at?: string | null;
  buyer_verified_at?: string | null;
}

