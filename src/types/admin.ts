import type { User } from './user';

// Seller verification / admin moderation domain.
// Kept aligned with existing SellerApplication type currently living in src/types.ts.
export interface SellerApplication {
  id: string;
  userId: string;
  displayName: string;
  expertise: string;
  bio: string;
  portfolio?: string;
  idNumber: string;
  ktpPhoto: string;
  npwpPhoto: string;
  selfiePhoto: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  user?: Partial<User>;
}

