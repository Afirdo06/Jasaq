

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

export interface ChatRoom {
  id: string;
  sellerId: string;
  buyerId: string;
  serviceId?: string;
  lastMessageAt?: string;
  createdAt: string;
  updatedAt: string;
}


