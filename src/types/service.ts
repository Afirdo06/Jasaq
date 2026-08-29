import type { User } from './user';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  color: string;
  description?: string;
  isActive: boolean;
}

export interface Service {
  id: string;
  userId: string;
  categoryId: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  revision: number;
  deliveryTime: number; // in days
  thumbnail: string;
  gallery?: string[];
  tags?: string[];
  status: 'pending' | 'active' | 'inactive' | 'banned';
  totalOrders: number;
  ratingAvg: number;
  createdAt: string;
  seller?: Partial<User>;
  category?: Partial<Category>;
  // Field mentah dari API yang belum dipetakan ke camelCase oleh sebagian pemanggil.
  delivery_days?: number;
  revision_limit?: number;
}

