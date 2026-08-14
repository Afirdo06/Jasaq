import { orderApi } from '../api/order.api';
import type { Service } from '../types/service';

// Preserve EXACT current order schema for compatibility with existing components
export interface LegacyOrder {
  id: string;
  orderCode?: string;
  serviceId: string;
  serviceTitle: string;
  price: number;
  status: string;
  escrowStatus?: string;
  workStage?: string;
  startedAt?: string | null;
  deliveredAt?: string | null;
  revisionLimit?: number | null;
  revisionCount?: number;
  deliveryNote?: string | null;
  deliveryFile?: string | null;
  revisionNote?: string | null;
  thumbnail: string;
  buyerId: string;
  sellerId?: string;
  buyer?: { id: string; name: string; avatar?: string | null } | null;
  seller?: { id: string; name: string; avatar?: string | null } | null;
  createdAt: string;
}

function mapOrder(order: any): LegacyOrder {
  return {
    id: String(order.id),
    orderCode: order.order_code,
    serviceId: String(order.service_id),
    serviceTitle: order.service?.title || 'Unknown Service',
    price: parseFloat(order.price || order.total_price || 0),
    status: order.status,
    escrowStatus: order.escrow_status,
    workStage: order.work_stage,
    startedAt: order.started_at ?? null,
    deliveredAt: order.delivered_at ?? null,
    revisionLimit: order.revision_limit ?? null,
    revisionCount: order.revision_count ?? 0,
    deliveryNote: order.delivery_note ?? null,
    deliveryFile: order.delivery_file ?? null,
    revisionNote: order.revision_note ?? null,
    thumbnail: order.service?.thumbnail || '',
    buyerId: String(order.buyer_id),
    sellerId: String(order.seller_id),
    buyer: order.buyer ? { id: String(order.buyer.id), name: order.buyer.name, avatar: order.buyer.avatar ?? null } : null,
    seller: order.seller ? { id: String(order.seller.id), name: order.seller.name, avatar: order.seller.avatar ?? null } : null,
    createdAt: order.created_at
  };
}

export const orderService = {
  async getOrders(): Promise<LegacyOrder[]> {
    const apiOrders = await orderApi.fetchOrders();
    return apiOrders.map(mapOrder);
  },

  async createOrder(serviceId: string, notes: string, price?: number, revisionLimit?: number): Promise<LegacyOrder> {
    const order = await orderApi.createOrder({
      service_id: serviceId,
      notes,
      price,
      revision_limit: revisionLimit,
    });
    return mapOrder(order);
  },

  calculateTotals(price: number): { platformFee: number; total: number } {
    const platformFee = price * 0.05;
    const total = price + platformFee;
    return { platformFee, total };
  },

  async placeOrder(service: Service, notes: string): Promise<LegacyOrder> {
    if (!notes.trim()) {
      throw new Error('Mohon tuliskan kebutuhan Anda.');
    }

    return await this.createOrder(service.id, notes);
  },

  async updateOrderStatus(orderId: string, status: string): Promise<any> {
    return await orderApi.updateStatus(orderId, status);
  },

  async startWork(orderId: string): Promise<LegacyOrder> {
    const order = await orderApi.startWork(orderId);
    return mapOrder(order);
  },

  async deliver(orderId: string, note: string, fileUrl?: string): Promise<LegacyOrder> {
    const order = await orderApi.deliver(orderId, note, fileUrl);
    return mapOrder(order);
  },

  async requestRevision(orderId: string, note: string): Promise<LegacyOrder> {
    const order = await orderApi.requestRevision(orderId, note);
    return mapOrder(order);
  }
};
