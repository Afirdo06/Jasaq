import type { ChatOffer, Message, ChatRoom } from '../types/chat';
import { chatApi } from '../api/chat.api';

export type ChatConversationMap = Record<string, Message[]>;

export const chatService = {
  // --------------------------
  // API Operations
  // --------------------------
  async getRooms(): Promise<ChatRoom[]> {
    return await chatApi.fetchRooms();
  },

  async getMessages(roomId: string): Promise<Message[]> {
    const messages = await chatApi.fetchMessages(roomId);
    return messages.map(m => this.normalizeMessage(m));
  },

  async sendMessage(roomId: string, message: Partial<Message>): Promise<Message> {
    const sent = await chatApi.sendMessage(roomId, message);
    return this.normalizeMessage(sent);
  },

  async createChatRoom(sellerId: string): Promise<ChatRoom> {
    return await chatApi.createRoom(sellerId);
  },

  async uploadFile(file: File): Promise<{ url: string; name: string; size: number }> {
    return await chatApi.uploadFile(file);
  },

  async updateOfferStatus(messageId: string, status: 'accepted' | 'rejected'): Promise<any> {
    return await chatApi.updateOfferStatus(messageId, status);
  },

  // --------------------------
  // Conversation helpers
  // --------------------------
  ensureConversation(map: ChatConversationMap, chatId: string): Message[] {
    return map[chatId] || [];
  },

  appendMessage(
    map: ChatConversationMap,
    chatId: string,
    message: Message
  ): ChatConversationMap {
    const current = this.ensureConversation(map, chatId);
    return {
      ...map,
      [chatId]: [...current, message],
    };
  },

  appendMessageToConversation(
    params: {
      prev: ChatConversationMap;
      chatId: string;
      message: Message;
    }
  ): ChatConversationMap {
    return this.appendMessage(params.prev, params.chatId, params.message);
  },

  normalizeMessage(input: any): Message {
    let rawOffer = input.offer_data || input.offer;
    while (typeof rawOffer === 'string' && rawOffer.trim() !== '') {
      try {
        rawOffer = JSON.parse(rawOffer);
      } catch (e) {
        console.error('Failed to parse offer_data string:', e);
        break;
      }
    }

    return {
      id: String(input.id),
      senderId: String(input.sender_id || input.senderId),
      receiverId: String(input.receiver_id || input.receiverId),
      orderId: input.order_id || input.orderId,
      message: input.message || input.text,
      isRead: !!(input.is_read || input.isRead),
      createdAt: input.created_at || input.createdAt,
      type: input.type || 'text',
      offer: rawOffer ? this.normalizeOffer(rawOffer) : undefined,
      fileUrl: input.file_url || input.fileUrl,
    };
  },

  normalizeConversation(map: ChatConversationMap): ChatConversationMap {
    const normalized: ChatConversationMap = {};
    Object.keys(map).forEach(chatId => {
      normalized[chatId] = (map[chatId] || []).map(m => this.normalizeMessage(m));
    });
    return normalized;
  },

  normalizeOffer(input: any): ChatOffer {
    if (typeof input === 'string') {
      try {
        input = JSON.parse(input);
      } catch (e) {}
    }

    // Support camelCase, snake_case and various fallbacks
    const priceVal = input?.price !== undefined ? input.price : (input?.price_amount !== undefined ? input.price_amount : 0);
    const deliveryVal = input?.delivery_time !== undefined ? input.delivery_time : (input?.deliveryTime !== undefined ? input.deliveryTime : 1);
    const revisionsVal = input?.revisions !== undefined ? input.revisions : (input?.revision_count !== undefined ? input.revision_count : undefined);

    return {
      id: input?.id ?? 'offer-' + Date.now(),
      price: parseFloat(String(priceVal || 0)),
      deliveryTime: parseInt(String(deliveryVal || 1)),
      revisions: revisionsVal !== undefined && revisionsVal !== null ? parseInt(String(revisionsVal)) : undefined,
      description: input?.description ?? input?.notes ?? '',
      status: input?.status ?? 'pending',
    };
  },

  buildOffer(params: {
    id: string;
    price: number;
    deliveryTime: number;
    revisions?: number;
    description: string;
    status: ChatOffer['status'];
  }): ChatOffer {
    return {
      id: params.id,
      price: params.price,
      deliveryTime: params.deliveryTime,
      revisions: params.revisions,
      description: params.description,
      status: params.status,
    };
  },

  buildTextMessage(params: {
    id: string;
    senderId: string;
    receiverId: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }): Message {
    return {
      id: params.id,
      senderId: params.senderId,
      receiverId: params.receiverId,
      message: params.message,
      isRead: params.isRead,
      createdAt: params.createdAt,
      type: 'text',
    };
  },

  buildOfferMessage(params: {
    id: string;
    senderId: string;
    receiverId: string;
    message: string;
    isRead: boolean;
    createdAt: string;
    offer: ChatOffer;
  }): Message {
    return {
      id: params.id,
      senderId: params.senderId,
      receiverId: params.receiverId,
      message: params.message,
      isRead: params.isRead,
      createdAt: params.createdAt,
      type: 'offer',
      offer: params.offer,
    };
  },

  buildPaymentConfirmationMessage(params: {
    id: string;
    senderId: string;
    receiverId: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }): Message {
    return {
      id: params.id,
      senderId: params.senderId,
      receiverId: params.receiverId,
      message: params.message,
      isRead: params.isRead,
      createdAt: params.createdAt,
      type: 'payment_confirmation',
    };
  },

  buildAutoReplyText(params: {
    senderId: string;
    receiverId: string;
    createdAt: string;
  }): Message {
    return this.buildTextMessage({
      id: (Date.now() + 1).toString(),
      senderId: params.senderId,
      receiverId: params.receiverId,
      message: 'Oke kak, akan segera saya tinjau permintaannya.',
      isRead: false,
      createdAt: params.createdAt,
    });
  },

  acceptOfferAndBuildConfirmation(params: {
    messages: Message[];
    offerMessageId: string;
    receiverId: string;
  }): Message[] {
    const updated: Message[] = params.messages.map(m => {
      if (m.id === params.offerMessageId && m.offer) {
        return {
          ...m,
          offer: {
            ...m.offer,
            status: 'accepted' as ChatOffer['status'],
          },
        };
      }
      return m;
    });

    const confirmation = this.buildPaymentConfirmationMessage({
      id: 'pay-' + Date.now(),
      senderId: 'system',
      receiverId: params.receiverId,
      message: 'Dana telah diamankan di Escrow JASAQ. Seller mulai bekerja.',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    return [...updated, confirmation];
  },

  updateConversationOnOfferAcceptance(params: {
    prev: ChatConversationMap;
    chatId: string;
    offerMessageId: string;
    receiverId: string;
  }): ChatConversationMap {
    const current = params.prev[params.chatId] || [];
    const updatedConversation = this.acceptOfferAndBuildConfirmation({
      messages: current,
      offerMessageId: params.offerMessageId,
      receiverId: params.receiverId,
    });

    return {
      ...params.prev,
      [params.chatId]: updatedConversation,
    };
  },

  buildAndAppendSendTextMessage(params: {
    prev: ChatConversationMap;
    chatId: string;
    senderId: string;
    receiverId: string;
    messageText: string;
    createdAt?: string;
    isRead?: boolean;
  }): ChatConversationMap {
    const createdAt = params.createdAt ?? new Date().toISOString();
    const msg: Message = this.buildTextMessage({
      id: Date.now().toString(),
      senderId: params.senderId,
      receiverId: params.receiverId,
      message: params.messageText,
      isRead: params.isRead ?? false,
      createdAt,
    });

    return this.appendMessageToConversation({
      prev: params.prev,
      chatId: params.chatId,
      message: msg,
    });
  },

  buildAndAppendCreateOfferMessage(params: {
    prev: ChatConversationMap;
    chatId: string;
    senderId: string;
    receiverId: string;
    offer: Partial<ChatOffer>;
    createdAt?: string;
  }): {
    next: ChatConversationMap;
    offerMessageId: string;
  } {
    const createdAt = params.createdAt ?? new Date().toISOString();

    const offerEntity = this.buildOffer({
      id: 'offer-' + Date.now(),
      price: params.offer.price || 0,
      deliveryTime: params.offer.deliveryTime || 1,
      description: params.offer.description || '',
      status: 'pending',
    });

    const offerMessageId = Date.now().toString();

    const offerMsg: Message = this.buildOfferMessage({
      id: offerMessageId,
      senderId: params.senderId,
      receiverId: params.receiverId,
      message: 'Saya mengirimkan penawaran khusus.',
      isRead: false,
      createdAt,
      offer: offerEntity,
    });

    const next = this.appendMessageToConversation({
      prev: params.prev,
      chatId: params.chatId,
      message: offerMsg,
    });

    return { next, offerMessageId };
  },

  buildAndAppendAutoReplyText(params: {
    prev: ChatConversationMap;
    chatId: string;
    senderId: string;
    receiverId: string;
    createdAt: string;
  }): ChatConversationMap {
    const reply: Message = this.buildAutoReplyText({
      senderId: params.senderId,
      receiverId: params.receiverId,
      createdAt: params.createdAt,
    });

    return this.appendMessageToConversation({
      prev: params.prev,
      chatId: params.chatId,
      message: reply,
    });
  },
};
