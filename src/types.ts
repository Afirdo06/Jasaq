export type UserRole = 'admin' | 'seller' | 'buyer';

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
}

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
}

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

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  orderId?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  type?: 'text' | 'offer' | 'payment_confirmation' | 'file' | 'payment';
  offer?: ChatOffer;
  fileUrl?: string;
}

export interface ChatOffer {
  id: string;
  price: number;
  description: string;
  deliveryTime: number;
  revisions?: number;
  status: 'pending' | 'accepted' | 'rejected' | 'paid';
}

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

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'order_new' | 'payment_success' | 'review_new' | 'status_change';
  isRead: boolean;
  data?: any;
  createdAt: string;
}
