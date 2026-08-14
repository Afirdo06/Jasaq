import type { User } from './user';

export interface Review {
  id: string;
  orderId: string;
  serviceId: string;
  buyerId: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyer?: Partial<User>;
}

