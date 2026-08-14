import type { Service } from './service';
import type { User } from './user';

export type OrderStatus = 'pending' | 'paid' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  orderCode: string; // JASAQ-YYYYMMDD-XXXXX
  buyerId: string;
  sellerId: string;
  serviceId: string;
  notes?: string;
  totalPrice: number;
  status: OrderStatus;
  deadline?: string;
  completedAt?: string;
  createdAt: string;
  service?: Partial<Service>;
  buyer?: Partial<User>;
  seller?: Partial<User>;
}

export interface Payment {
  id: string;
  orderId: string;
  snapToken?: string;
  transactionId?: string;
  paymentType?: string;
  amount: number;
  status: 'pending' | 'paid' | 'failed' | 'expired' | 'refund';
  paidAt?: string;
  createdAt: string;
}

