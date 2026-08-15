import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Send, Paperclip, MoreVertical, ShieldCheck,
  Clock, Package, CheckCircle2, User, Search,
  ChevronLeft, Trash2, Sliders, Briefcase, DollarSign,
  Calendar, RotateCcw, X, Plus, AlertCircle, MessageSquare, Star,
  File as FileIcon, Download, HelpCircle, Loader
} from 'lucide-react';
// Tanpa AnimatePresence: pembungkusnya berupa <div> biasa tanpa key, sehingga
// node modal tidak pernah dilepas dan menyisakan overlay tak terlihat yang
// menutupi layar serta mematikan seluruh klik. Animasi masuk tetap dipakai.
import { motion } from 'motion/react';
import { useApp } from '../../App';
import { Message, ChatOffer } from '../../types';
import { clsx } from 'clsx';
import { chatService } from '../../services/chat.service';
import { serviceService } from '../../services/service.service';
import { orderService } from '../../services/order.service';
import { paymentService } from '../../services/payment.service';
import { apiClient } from '../../api/client';
import { toast } from '../../components/ui/Toast';


declare global {
  interface Window {
    snap?: any;
  }
}

const AVATAR_FALLBACK = '/src/assets/avatar-fallback.png';

// Laravel membalas galat validasi sebagai { status, message: { field: ["..."] } }.
// Tanpa diuraikan, objek itu tercetak sebagai "[object Object]" sehingga penyebab
// sebenarnya tidak pernah terlihat oleh pengguna maupun di konsol.
function uraikanGalat(err: any): string {
  const m = err?.message ?? err?.response?.data?.message ?? err;
  if (typeof m === 'string') return m;
  if (m && typeof m === 'object') {
    const rincian = Object.entries(m)
      .map(([kolom, pesan]) => `${kolom}: ${Array.isArray(pesan) ? pesan.join(', ') : String(pesan)}`)
      .join(' | ');
    if (rincian) return rincian;
  }
  return 'Terjadi kesalahan yang tidak dikenali.';
}

// Pesan berkas disimpan sebagai "[FILE]url|nama|ukuran". Gelembung obrolan
// sudah menguraikannya, tetapi pratinjau di daftar ruang perlu diringkas
// sendiri agar tidak menampilkan URL mentah.
function ringkasPesan(teks: string): string {
  if (!teks?.startsWith('[FILE]')) return teks;
  const nama = teks.replace('[FILE]', '').split('|')[1];
  return `📎 ${nama || 'Berkas'}`;
}

// Judul kartu status harus mengikuti tahapan pesanan yang sebenarnya.
// Sebelumnya tertulis mati "Pekerjaan Selesai", sehingga pesanan yang baru
// dibayar pun diumumkan sudah selesai dan menunggu persetujuan pembeli.
function labelTahap(order: any): { judul: string; ket: string } {
  const status = order?.status;
  const tahap = order?.workStage ?? order?.work_stage;

  if (status === 'completed') return { judul: 'Pesanan Selesai', ket: 'Pembayaran telah diteruskan ke penjual' };
  if (tahap === 'delivered') return { judul: 'Hasil Pekerjaan Dikirim', ket: 'Menunggu persetujuan pembeli' };
  if (tahap === 'revision_requested') return { judul: 'Revisi Diminta', ket: 'Menunggu penjual mengirim perbaikan' };
  if (tahap === 'in_progress') return { judul: 'Sedang Dikerjakan', ket: 'Penjual sedang mengerjakan pesanan' };
  return { judul: 'Pembayaran Diterima', ket: 'Dana diamankan di escrow JASAQ' };
}

// Banyak pengguna belum mengunggah foto profil. Tanpa cadangan, <img src={undefined}>
// menyisakan kotak putih kosong, sehingga percakapan sulit dibaca.
function Avatar({ src, nama, className }: { src?: string | null; nama?: string | null; className: string }) {
  if (src) {
    return <img src={src} alt={nama ?? ''} loading="lazy" className={`${className} object-cover`} />;
  }
  const inisial = (nama?.trim()?.[0] ?? '?').toUpperCase();
  return (
    <div className={`${className} bg-brand/10 text-brand grid place-items-center font-black select-none`} aria-hidden="true">
      {inisial}
    </div>
  );
}


export default function Chat() {
  const { userId: urlUserId } = useParams();
  const { user } = useApp();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<any[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [newMessage, setNewMessage] = useState('');
  const [roomSearchQuery, setRoomSearchQuery] = useState('');
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [isReviewSuccessOpen, setIsReviewSuccessOpen] = useState(false);
  const [isCompletionSuccessOpen, setIsCompletionSuccessOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    orderId: string;
    step: 'satisfaction' | 'final_confirm' | 'revision_alert';
  }>({
    isOpen: false,
    orderId: '',
    step: 'satisfaction'
  });
  const [isReleasing, setIsReleasing] = useState(false);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const [acceptingOfferId, setAcceptingOfferId] = useState<string | null>(null);
  const [rejectingOfferId, setRejectingOfferId] = useState<string | null>(null);
  const [memulaiOrderId, setMemulaiOrderId] = useState<string | null>(null);
  const [isSyncingPayment, setIsSyncingPayment] = useState(false);
  const [deliveryModal, setDeliveryModal] = useState<{ isOpen: boolean; note: string; fileUrl: string; fileName: string; fileSize: number; isUploading: boolean }>({
    isOpen: false, note: '', fileUrl: '', fileName: '', fileSize: 0, isUploading: false,
  });
  const [isDelivering, setIsDelivering] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const [isRequestingRevision, setIsRequestingRevision] = useState(false);
  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    orderId: string | null;
    amount: number;
    snapToken: string | null;
  }>({
    isOpen: false,
    orderId: null,
    amount: 0,
    snapToken: null
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasCreatedRoom = useRef(false);
  const lastUrlUserId = useRef<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await chatService.uploadFile(file);
      const messageText = `[FILE]${res.url}|${res.name}|${res.size}`;
      const sent = await chatService.sendMessage(activeChatId!, { message: messageText, type: 'text' });

      setMessages(prev => ({
        ...prev,
        [activeChatId!]: [...(prev[activeChatId!] || []), sent]
      }));
    } catch (err) {
      console.error('Failed to upload file:', err);
      alert('Gagal mengunggah file. Pastikan ukuran file di bawah 20MB.');
    }
  };
  const [attachedService, setAttachedService] = useState<any | null>(null);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerDelivery, setOfferDelivery] = useState('');
  const [offerRevisions, setOfferRevisions] = useState('');
  const [offerDesc, setOfferDesc] = useState('');

  // Fetch service to inquire about if present in URL query params
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const serviceId = queryParams.get('serviceId');
    if (serviceId) {
      serviceService.getServiceById(serviceId).then(res => {
        if (res) {
          setAttachedService(res);
        }
      });
    }
  }, [urlUserId]);

  // Fetch rooms list
  const fetchRooms = async () => {
    try {
      const data = await chatService.getRooms();
      setRooms(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
      return [];
    } finally {
      setIsLoadingRooms(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRooms();
    }
  }, [user]);

  // Handle URL seller/user target
  useEffect(() => {
    if (urlUserId !== lastUrlUserId.current) {
      hasCreatedRoom.current = false;
      lastUrlUserId.current = urlUserId || null;
    }

    if (!user || !urlUserId || hasCreatedRoom.current || isLoadingRooms) return;

    const checkAndInitRoom = async () => {
      hasCreatedRoom.current = true;
      // Check if room with this user already exists
      const existing = rooms.find(r =>
        (String(r.buyer_id) === String(user.id) && String(r.seller_id) === String(urlUserId)) ||
        (String(r.seller_id) === String(user.id) && String(r.buyer_id) === String(urlUserId))
      );

      if (existing) {
        setActiveChatId(String(existing.id));
      } else {
        try {
          // Create new chat room
          const newRoom = await chatService.createChatRoom(urlUserId);
          await fetchRooms();
          setActiveChatId(String(newRoom.id));
        } catch (err) {
          console.error('Failed to create chat room:', err);
        }
      }
    };

    checkAndInitRoom();
  }, [urlUserId, rooms, user, isLoadingRooms]);

  // Load and poll messages for active room
  useEffect(() => {
    if (!activeChatId || !user) return;

    const fetchMessages = async () => {
      try {
        const data = await chatService.getMessages(activeChatId);
        setMessages(prev => ({
          ...prev,
          [activeChatId]: data
        }));
      } catch (err: any) {
        if (err?.message === 'Unauthenticated.' || err?.message === 'Unauthorized' || err?.status === 401) {
          return;
        }
        console.error('Failed to fetch messages:', err);
      }
    };

    fetchMessages();

    // Poll every 3 seconds for real-time chat feel
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [activeChatId, user]);

  const activeRoom = rooms.find(r => String(r.id) === String(activeChatId));
  const recipient = activeRoom ? (String(activeRoom.buyer_id) === String(user?.id) ? activeRoom.seller : activeRoom.buyer) : null;

  const [activeOrder, setActiveOrder] = useState<any | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Fetch active order between the buyer and seller in the current room
  const fetchActiveOrder = async () => {
    if (!user || !recipient) {
      setActiveOrder(null);
      return;
    }
    try {
      const orders = await orderService.getOrders();
      const activeStatuses = ['paid', 'pending', 'delivered', 'seller_confirmed', 'buyer_confirmed'];
      const active = orders.find(o =>
        activeStatuses.includes(o.status) &&
        ((String(o.buyerId) === String(user.id) && String(o.sellerId) === String(recipient.id)) ||
          (String(o.sellerId) === String(user.id) && String(o.buyerId) === String(recipient.id)))
      );
      setActiveOrder(active || null);
    } catch (err) {
      console.error('Failed to fetch active order:', err);
    }
  };

  useEffect(() => {
    fetchActiveOrder();

    // Status pesanan ikut di-polling dengan irama yang sama seperti pesan.
    // Sebelumnya hanya pesan yang diperbarui berkala, sedangkan status pesanan
    // hanya diambil ulang ketika pengguna itu sendiri melakukan sesuatu —
    // akibatnya perubahan dari lawan bicara (misalnya seller mengirim hasil)
    // baru terlihat setelah halaman dimuat ulang secara manual.
    const interval = setInterval(fetchActiveOrder, 3000);
    return () => clearInterval(interval);
  }, [activeChatId, rooms, user, recipient]);

  // Manually re-check payment status with Midtrans for an order stuck at status='paid'
  // without escrow ever reaching 'held' (e.g. bank transfer/QRIS/e-wallet that was still
  // pending when the Snap dialog closed, or completed later via the Midtrans simulator).
  const handleSyncPaymentStatus = async (orderId: string) => {
    if (isSyncingPayment) return;
    setIsSyncingPayment(true);
    try {
      const result = await paymentService.syncStatus(Number(orderId));
      const order = result?.data?.order ?? result?.order;
      await fetchActiveOrder();

      if (order?.escrow_status === 'held') {
        alert('Pembayaran terverifikasi! Dana sudah diamankan di Escrow, silakan lanjutkan.');
      } else if (order?.status === 'cancelled') {
        alert('Pembayaran gagal/kedaluwarsa di Midtrans. Order ini dibatalkan — silakan buat penawaran baru.');
      } else {
        alert('Pembayaran masih berstatus pending di Midtrans. Selesaikan pembayarannya lalu cek lagi.');
      }
    } catch (err: any) {
      console.error('Failed to sync payment status:', err);
      alert(err?.message || 'Gagal mengecek status pembayaran ke Midtrans.');
    } finally {
      setIsSyncingPayment(false);
    }
  };

  const handleDeliveryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDeliveryModal(prev => ({ ...prev, isUploading: true }));
    try {
      const res = await chatService.uploadFile(file);
      setDeliveryModal(prev => ({ ...prev, fileUrl: res.url, fileName: res.name, fileSize: res.size, isUploading: false }));
    } catch (err) {
      console.error('Failed to upload delivery file:', err);
      alert('Gagal mengunggah berkas. Pastikan ukuran di bawah 20MB.');
      setDeliveryModal(prev => ({ ...prev, isUploading: false }));
    }
  };

  const handleSubmitDelivery = async () => {
    if (!activeOrder || !activeChatId) return;
    if (!deliveryModal.note.trim()) {
      alert('Mohon tuliskan catatan hasil pekerjaan.');
      return;
    }

    setIsDelivering(true);
    try {
      const isRedelivery = activeOrder.workStage === 'revision_requested';
      await orderService.deliver(activeOrder.id, deliveryModal.note.trim(), deliveryModal.fileUrl || undefined);

      const text = `${isRedelivery ? 'Hasil revisi telah dikirim' : 'Hasil pekerjaan telah dikirim'} untuk order #${activeOrder.id}.\n\n${deliveryModal.note.trim()}`;
      const sent = await chatService.sendMessage(activeChatId, { message: text, type: 'text' });
      setMessages(prev => ({ ...prev, [activeChatId]: [...(prev[activeChatId] || []), sent] }));

      // Send the actual attachment as its own [FILE] message so it renders as a real
      // openable/downloadable file card, not just a mention of its name in plain text.
      if (deliveryModal.fileUrl) {
        const fileMessageText = `[FILE]${deliveryModal.fileUrl}|${deliveryModal.fileName}|${deliveryModal.fileSize}`;
        const sentFile = await chatService.sendMessage(activeChatId, { message: fileMessageText, type: 'text' });
        setMessages(prev => ({ ...prev, [activeChatId]: [...(prev[activeChatId] || []), sentFile] }));
      }

      await fetchActiveOrder();
      setDeliveryModal({ isOpen: false, note: '', fileUrl: '', fileName: '', fileSize: 0, isUploading: false });
      setIsCompletionSuccessOpen(true);
    } catch (err: any) {
      console.error('Failed to submit delivery:', err);
      alert(err?.message || 'Gagal mengirim hasil pekerjaan.');
    } finally {
      setIsDelivering(false);
    }
  };

  const handleSubmitRevisionRequest = async () => {
    if (!activeOrder || !activeChatId) return;
    if (!revisionNote.trim()) {
      alert('Mohon tuliskan detail revisi yang diminta.');
      return;
    }

    setIsRequestingRevision(true);
    try {
      await orderService.requestRevision(activeOrder.id, revisionNote.trim());

      const text = `Meminta revisi untuk order #${activeOrder.id}:\n\n${revisionNote.trim()}`;
      const sent = await chatService.sendMessage(activeChatId, { message: text, type: 'text' });
      setMessages(prev => ({ ...prev, [activeChatId]: [...(prev[activeChatId] || []), sent] }));

      await fetchActiveOrder();
      setRevisionNote('');
      setConfirmModal({ isOpen: false, orderId: '', step: 'satisfaction' });
    } catch (err: any) {
      console.error('Failed to request revision:', err);
      alert(err?.message || 'Gagal mengirim permintaan revisi.');
    } finally {
      setIsRequestingRevision(false);
    }
  };

  const handleReleaseEscrow = (orderId: string) => {
    setConfirmModal({
      isOpen: true,
      orderId,
      step: 'satisfaction'
    });
  };

  const executeReleaseEscrow = async () => {
    const { orderId } = confirmModal;
    if (!orderId) return;

    setIsReleasing(true);
    try {
      await paymentService.releaseEscrow(Number(orderId));

      const text = `Saya telah menyetujui penyelesaian order #${orderId} dan merilis pembayaran ke penjual. Terima kasih!`;
      const sent = await chatService.sendMessage(activeChatId!, { message: text, type: 'text' });
      setMessages(prev => ({
        ...prev,
        [activeChatId!]: [...(prev[activeChatId!] || []), sent]
      }));

      await fetchActiveOrder();

      setConfirmModal({ isOpen: false, orderId: '', step: 'satisfaction' });
      setReviewOrderId(orderId);
      setIsReviewModalOpen(true);
    } catch (err) {
      console.error('Failed to release escrow:', err);
      alert('Gagal melepas pembayaran.');
    } finally {
      setIsReleasing(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrderId) return;

    setIsSubmittingReview(true);
    try {
      await apiClient.post('/reviews', {
        order_id: Number(reviewOrderId),
        rating,
        comment
      });
      setIsReviewModalOpen(false);
      setIsReviewSuccessOpen(true);
      setComment('');
      setRating(5);
    } catch (err: any) {
      console.error('Failed to submit review:', err);
      alert(err?.message || 'Gagal mengirim ulasan.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const conversations = rooms.map(room => {
    const isBuyer = String(room.buyer_id) === String(user?.id);
    const peer = isBuyer ? room.seller : room.buyer;
    const roomMessages = messages[room.id] || [];
    const lastMsg = roomMessages[roomMessages.length - 1] || (room.messages?.[0] ? chatService.normalizeMessage(room.messages[0]) : null);
    return {
      id: String(room.id),
      name: peer?.name || 'User Jasaq',
      // Dibiarkan kosong bila pengguna belum punya foto. Sebelumnya diisi foto
      // stok Unsplash, sehingga semua lawan bicara tampak berwajah sama.
      // Komponen Avatar yang menggantinya dengan huruf awal nama.
      avatar: peer?.avatar || null,
      recipientId: String(peer?.id),
      peer,
      lastMsg
    };
  });

  const prevMessageCountRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !activeChatId) return;

    const count = (messages[activeChatId] || []).length;
    const prevCount = prevMessageCountRef.current[activeChatId] ?? 0;
    const isNewChat = prevCount === 0;
    const hasNewMessage = count > prevCount;
    // "Near bottom" = user hasn't scrolled up to read history; safe to auto-follow.
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const wasNearBottom = distanceFromBottom < 150;

    if (isNewChat || (hasNewMessage && wasNearBottom)) {
      el.scrollTop = el.scrollHeight;
    }

    prevMessageCountRef.current[activeChatId] = count;
  }, [messages, activeChatId]);

  const handleSendMessage = async (e?: any) => {
    e?.preventDefault();
    if (!newMessage.trim() || !activeChatId) return;

    try {
      const sent = await chatService.sendMessage(activeChatId, { message: newMessage, type: 'text' });
      setMessages(prev => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), sent]
      }));
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleCreateOffer = async (offer: Partial<ChatOffer> & { revisions?: number }) => {

    if (!activeChatId) return;

    // Nilai negatif pernah lolos ke sini dan baru ditolak backend saat Buyer menekan
    // "Terima & Bayar" (revision_limit wajib >= 0), sehingga penawaran terlanjur
    // berstatus accepted tanpa pesanan. Karena itu dihadang sejak pembuatan.
    const harga = Number(offer.price);
    const hari = Number(offer.deliveryTime);
    const revisi = offer.revisions;

    if (!Number.isFinite(harga) || harga <= 0) {
      toast.error('Harga penawaran harus diisi dan lebih besar dari nol.');
      return;
    }
    if (!Number.isInteger(hari) || hari < 1) {
      toast.error('Waktu pengerjaan minimal 1 hari.');
      return;
    }
    if (revisi !== undefined && (!Number.isInteger(revisi) || revisi < 0)) {
      toast.error('Jumlah revisi tidak boleh negatif.');
      return;
    }
    if (!offer.description?.trim()) {
      toast.error('Deskripsi pekerjaan wajib diisi.');
      return;
    }

    try {
      const sent = await chatService.sendMessage(activeChatId, {
        message: 'Saya mengirimkan penawaran khusus.',
        type: 'offer',
        offerData: {
          price: offer.price,
          delivery_time: offer.deliveryTime,
          revisions: offer.revisions,
          description: offer.description,
          status: 'pending'
        }
      } as any);
      setMessages(prev => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), sent]
      }));
      setIsOfferModalOpen(false);
      setOfferPrice('');
      setOfferDelivery('');
      setOfferRevisions('');
      setOfferDesc('');
      toast.success('Penawaran berhasil dikirim kepada buyer.');
    } catch (err) {
      console.error('Failed to create offer:', err);
      toast.error(uraikanGalat(err));
    }
  };

  // Seller menandai pesanan mulai dikerjakan, lalu memberi tahu Buyer lewat chat
  // sehingga perkembangannya terlihat tanpa Buyer harus bertanya.
  const handleStartWork = async (orderId: string) => {
    if (memulaiOrderId) return;
    setMemulaiOrderId(orderId);
    try {
      await orderService.startWork(orderId);
      await fetchActiveOrder();

      if (activeChatId) {
        const teks = `Pengerjaan untuk order #${orderId} telah dimulai. Perkembangannya dapat dipantau pada halaman detail pesanan.`;
        const sent = await chatService.sendMessage(activeChatId, { message: teks, type: 'text' });
        setMessages(prev => ({
          ...prev,
          [activeChatId]: [...(prev[activeChatId] || []), sent]
        }));
      }
      toast.success('Pesanan ditandai sedang dikerjakan.');
    } catch (err: any) {
      console.error('[handleStartWork] Error:', err);
      toast.error(uraikanGalat(err));
    } finally {
      setMemulaiOrderId(null);
    }
  };

  // UC-15 memberi Buyer dua pilihan: menerima atau menolak. Menolak hanya
  // menutup penawaran (tidak membuat order), sehingga Seller bisa mengirim
  // penawaran baru dengan harga atau tenggat yang sudah direvisi.
  const handleRejectOffer = async (messageId: string) => {
    if (!activeChatId) return;
    if (acceptingOfferId || rejectingOfferId) return;
    if (!window.confirm('Tolak penawaran ini? Seller dapat mengirimkan penawaran baru setelahnya.')) return;

    setRejectingOfferId(messageId);
    try {
      await chatService.updateOfferStatus(messageId, 'rejected');

      setMessages(prev => ({
        ...prev,
        [activeChatId]: (prev[activeChatId] || []).map(m =>
          m.id === messageId ? { ...m, offer: { ...m.offer!, status: 'rejected' as const } } : m
        )
      }));

      const sent = await chatService.sendMessage(activeChatId, {
        message: 'Penawaran ditolak. Silakan kirimkan penawaran baru bila memungkinkan.',
        type: 'text'
      });
      setMessages(prev => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), sent]
      }));

      toast.info('Penawaran telah ditolak.');
    } catch (err: any) {
      console.error('[handleRejectOffer] Error:', err);
      toast.error(err?.message || 'Penawaran ini sudah ditanggapi sebelumnya.');
    } finally {
      setRejectingOfferId(null);
    }
  };

  const handleAcceptOffer = async (messageId: string) => {
    if (!activeChatId) return;

    // Guard: block re-entrant clicks/polling races while an accept is already in flight.
    if (acceptingOfferId || rejectingOfferId) return;
    setAcceptingOfferId(messageId);

    try {
      console.log('[handleAcceptOffer] Starting...');

      // 1. Find the custom offer message
      const msg = messages[activeChatId]?.find(m => m.id === messageId);
      console.log('Message found:', msg);

      if (!msg || !msg.offer) {
        console.error('Custom offer message not found or missing offer details');
        alert('Penawaran tidak ditemukan. Silakan refresh dan coba lagi.');
        return;
      }

      console.log('Offer details:', msg.offer);

      // 1b. Atomically claim the offer server-side before doing anything else.
      // This is the real guard against duplicate orders: if this call fails with
      // a conflict (already accepted/rejected by another click, tab, or poll cycle),
      // we stop here instead of creating a second order for the same offer.
      try {
        await chatService.updateOfferStatus(messageId, 'accepted');
      } catch (claimErr: any) {
        console.error('Failed to claim offer:', claimErr);
        alert(claimErr?.message || 'Penawaran ini sudah diproses sebelumnya.');
        return;
      }

      // 2. Get seller info from current chat room
      const chatRoom = rooms.find(r => String(r.id) === activeChatId);
      console.log('Chat room:', chatRoom);
      
      if (!chatRoom) {
        throw new Error('Chat room not found');
      }

      // Determine who is the seller (the one who sent the offer)
      const isBuyerMe = String(chatRoom.buyer_id) === String(user?.id);
      const sellerId = isBuyerMe ? chatRoom.seller_id : chatRoom.buyer_id;
      console.log('Seller ID:', sellerId);

      // 3. Find a valid service from seller
      console.log('Looking for seller services...');
      let serviceId: any = attachedService?.id;
      
      if (!serviceId) {
        try {
          const sellerServices = await serviceService.getServicesBySeller(sellerId);

          if (sellerServices[0]) {
            serviceId = sellerServices[0].id;
          } else {
            console.warn('No service found for seller');
          }
        } catch (err) {
          console.warn('Failed to fetch services:', err);
        }
      }

      if (!serviceId) {
        throw new Error('Service ID tidak dapat ditentukan. Pastikan seller memiliki layanan.');
      }

      console.log('Using serviceId:', serviceId);

      // 4. Create order with proper error handling
      console.log('Creating order...');
      let order;
      try {
        order = await orderService.createOrder(
          String(serviceId), // service_id - convert to string
          msg.offer.description || 'Custom offer accepted', // notes
          Number(msg.offer.price), // price - convert to number
          msg.offer.revisions !== undefined && msg.offer.revisions !== null ? Number(msg.offer.revisions) : undefined
        );
        console.log('Order created:', order);
      } catch (orderErr: any) {
        console.error('Order creation failed:', JSON.stringify(orderErr, null, 2));
        throw new Error(`Gagal membuat order: ${uraikanGalat(orderErr)}`);
      }

      if (!order || !order.id) {
        throw new Error('Order tidak memiliki ID yang valid');
      }

      // 5. Get Midtrans Snap Token for payment
      console.log('Getting Midtrans token...');
      setIsPaymentProcessing(true);
      
      let transactionResponse;
      try {
        transactionResponse = await paymentService.createTransaction(Number(order.id));
        console.log('Transaction response:', transactionResponse);
      } catch (payErr: any) {
        console.error('Payment transaction failed:', payErr);
        throw new Error(`Gagal membuat transaksi pembayaran: ${payErr?.message || 'Unknown error'}`);
      }
      
      const snapToken = (transactionResponse as any)?.snap_token || (transactionResponse as any)?.data?.snap_token;

      console.log('Snap token obtained:', snapToken ? snapToken.substring(0, 20) + '...' : 'none');
      
      if (!snapToken) {
        console.error('No snap token in response:', transactionResponse);
        throw new Error('Gagal mendapatkan payment token dari Midtrans');
      }
      
      // 6. Open payment modal
      console.log('Opening payment modal...');
      setPaymentModal({
        isOpen: true,
        orderId: order.id,
        amount: Number(msg.offer.price),
        snapToken: snapToken
      });

      // 7. Update offer status to accepted in UI
      setMessages(prev => ({
        ...prev,
        [activeChatId]: (prev[activeChatId] || []).map(m =>
          m.id === messageId ? { ...m, offer: { ...m.offer!, status: 'accepted' as const } } : m
        )
      }));

      console.log('[handleAcceptOffer] Completed successfully!');
      setIsPaymentProcessing(false);
    } catch (err: any) {
      console.error('[handleAcceptOffer] Error:', err);
      setIsPaymentProcessing(false);
      const errorMsg = err?.message || 'Penawaran sudah ditandai diterima, namun proses pembayaran gagal dibuat. Silakan hubungi Seller melalui chat untuk mengirim penawaran baru.';
      alert(errorMsg);
    } finally {
      setAcceptingOfferId(null);
    }
  };

  // Snap.js's onSuccess/onPending only reflect what the popup dialog reported client-side —
  // they are not proof a payment actually settled. The real status can only come from
  // Midtrans itself, so we always reconcile against their API before trusting anything.
  const reconcilePaymentAfterSnap = async () => {
    const orderId = paymentModal.orderId;
    if (!orderId || !activeChatId) return;

    try {
      const result = await paymentService.syncStatus(Number(orderId));
      const order = result?.data?.order ?? result?.order;
      const escrowStatus = order?.escrow_status;

      let text: string;
      if (escrowStatus === 'held') {
        text = `Pembayaran berhasil. Dana telah diamankan di Escrow JASAQ. Proyek #${orderId} dimulai, Seller dapat mulai bekerja.`;
      } else if (order?.status === 'cancelled') {
        text = `Pembayaran untuk order #${orderId} gagal/kedaluwarsa. Silakan buat penawaran baru untuk mencoba lagi.`;
      } else {
        text = `Pembayaran untuk order #${orderId} masih diproses. Status akan diperbarui begitu Midtrans mengonfirmasi.`;
      }

      const sent = await chatService.sendMessage(activeChatId, { message: text, type: 'payment' });
      setMessages(prev => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), sent]
      }));

      await fetchActiveOrder();
      setPaymentModal({ isOpen: false, orderId: null, amount: 0, snapToken: null });

      if (escrowStatus === 'held') {
        toast.success('Pembayaran berhasil dilakukan.');
      } else if (order?.status === 'cancelled') {
        toast.error('Pembayaran gagal dilakukan.');
      } else {
        toast.info('Pembayaran masih diproses. Kami akan memperbarui status secara otomatis.');
      }
    } catch (err: any) {
      console.error('Failed to sync payment status:', err);
      toast.error(err?.message || 'Gagal memverifikasi status pembayaran ke Midtrans. Silakan cek kembali nanti.');
    }
  };

  const handleProcessPayment = async () => {
    if (!paymentModal.snapToken) return;

  try {
      // Avoid TS ambient decl inside function
      if ((window as any).snap) {

        window.snap.pay(paymentModal.snapToken, {
          onSuccess: async (result: any) => {
            console.log('Payment popup reported success:', result);
            await reconcilePaymentAfterSnap();
          },
          onPending: async (result: any) => {
            console.log('Payment popup reported pending:', result);
            await reconcilePaymentAfterSnap();
          },
          onError: (result: any) => {
            console.error('Payment error:', result);
            toast.error('Pembayaran gagal dilakukan.');
          },
          onClose: () => {
            console.log('Payment dialog closed');
          }
        });
      }
    } catch (err) {
      console.error('Payment process error:', err);
      toast.error('Terjadi kesalahan saat memproses pembayaran.');
    }
  };


  return (
    <div className="flex h-[calc(100vh-80px)] bg-surface overflow-hidden">
      {/* Sidebar List Chat */}
      <div className={clsx(
        "bg-white border-r border-stone-warm flex flex-col transition-all duration-300",
        activeChatId ? "hidden md:flex w-96" : "w-full md:w-96"
      )}>
        <div className="p-6 border-b border-surface space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-heading font-black text-ink tracking-tighter">Pesan</h2>
            <div className="flex gap-2">
              <button className="p-2 bg-surface rounded-xl text-ink-4 hover:text-brand"><Sliders className="h-4 w-4" /></button>
              <button className="p-2 bg-surface rounded-xl text-ink-4 hover:text-brand"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 group-focus-within:text-brand transition-colors" />
            <input
              type="text"
              placeholder="Cari user atau jasa..."
              className="w-full pl-12 pr-4 py-3 bg-surface rounded-2xl text-xs font-bold border-none focus:ring-2 focus:ring-brand"
              value={roomSearchQuery}
              onChange={(e) => setRoomSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {conversations
            .filter(u => 
              u.name.toLowerCase().includes(roomSearchQuery.toLowerCase()) || 
              (u.lastMsg?.message || '').toLowerCase().includes(roomSearchQuery.toLowerCase())
            )
            .map(u => {
              // messages[] hanya terisi untuk ruang yang sedang dibuka, jadi mundur
              // ke u.lastMsg (pesan terakhir dari API) agar daftar ruang tidak
              // selalu tertulis "Mulai percakapan baru...".
              const lastMsg = messages[u.id]?.[messages[u.id].length - 1] ?? u.lastMsg;
            return (
              <div
                key={u.id}
                onClick={() => setActiveChatId(u.id)}
                className={clsx(
                  "p-5 flex items-center gap-4 cursor-pointer transition-all border-b border-surface/50 hover:bg-surface",
                  activeChatId === u.id && "bg-brand/5 border-r-4 border-r-brand shadow-inner"
                )}
              >
                <div className="relative">
                  <Avatar src={u.avatar} nama={u.name} className="w-14 h-14 rounded-2xl shadow-sm" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success rounded-full border-4 border-white"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-black text-sm text-ink truncate tracking-tight">{u.name}</h4>
                    <span className="text-[9px] font-black text-ink-4 uppercase tracking-widest">
                      {lastMsg ? new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Baru'}
                    </span>
                  </div>
                  <p className={clsx(
                    "text-xs truncate font-medium",
                    activeChatId === u.id ? "text-brand" : "text-ink-3"
                  )}>
                    {lastMsg ? ringkasPesan(lastMsg.message) : "Mulai percakapan baru..."}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Area Chat Utama */}
      <div className={clsx(
        "flex-1 flex flex-col bg-white overflow-hidden relative",
        !activeChatId && "hidden md:flex items-center justify-center bg-surface/50"
      )}>
        {!activeChatId ? (
          <div className="text-center space-y-6 max-w-sm">
            <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center mx-auto ring-8 ring-stone-warm">
              <MessageSquare className="h-10 w-10 text-ink-4" />
            </div>
            <div>
              <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">Pilih Percakapan</h3>
              <p className="text-sm text-ink-4 font-medium leading-relaxed mt-2">Pilih salah satu kontak di samping untuk mulai berdiskusi tentang proyek Anda.</p>
            </div>
          </div>
        ) : (
          <>
            <header className="p-5 border-b border-surface flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveChatId(null)} className="md:hidden p-2 hover:bg-stone-warm rounded-xl">
                  <ChevronLeft className="h-5 w-5 text-ink-2" />
                </button>
                <div className="relative">
                  <Avatar src={recipient?.avatar} nama={recipient?.name} className="w-12 h-12 rounded-xl border border-stone-warm shadow-sm" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <h3 className="font-heading font-black text-ink leading-none mb-1">{recipient?.name}</h3>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                    <p className="text-[10px] font-black text-success uppercase tracking-[0.2em]">Online</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-3 hover:bg-surface rounded-xl text-ink-4 border border-transparent hover:border-stone-warm transition-all"><Search className="h-5 w-5" /></button>
                <button className="p-3 hover:bg-surface rounded-xl text-ink-4 border border-transparent hover:border-stone-warm transition-all"><MoreVertical className="h-5 w-5" /></button>
              </div>
            </header>

            {activeOrder && (
              <div className="bg-brand/5 border-b border-brand/10 px-8 py-3 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center text-brand">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-brand uppercase tracking-widest">Order Aktif: #{activeOrder.id}</p>
                    <h4 className="text-xs font-bold text-ink">{activeOrder.serviceTitle}</h4>
                    <p className="text-xs font-bold text-brand mt-0.5">Rp {activeOrder.price.toLocaleString('id-ID')} • Status: <span className="uppercase font-extrabold">{activeOrder.status}</span></p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {user?.role === 'seller' && activeOrder.status === 'paid' && activeOrder.escrowStatus === 'held' && activeOrder.workStage === 'not_started' && (
                    <button
                      onClick={() => handleStartWork(activeOrder.id)}
                      disabled={memulaiOrderId === activeOrder.id}
                      className="px-4 py-2 bg-brand hover:bg-brand-dark text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-md shadow-brand/15 disabled:opacity-60"
                    >
                      {memulaiOrderId === activeOrder.id ? 'Memproses...' : 'Mulai Kerjakan'}
                    </button>
                  )}

                  {user?.role === 'seller' && activeOrder.status === 'paid' && activeOrder.workStage !== 'delivered' && activeOrder.workStage !== 'not_started' && (
                    <button
                      onClick={() => setDeliveryModal({ isOpen: true, note: '', fileUrl: '', fileName: '', fileSize: 0, isUploading: false })}
                      className="px-4 py-2 bg-success hover:brightness-90 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-md shadow-success/15"
                    >
                      {activeOrder.workStage === 'revision_requested' ? 'Kirim Hasil Revisi' : 'Kirim Hasil Pekerjaan'}
                    </button>
                  )}

                  {user?.role === 'seller' && activeOrder.status === 'paid' && activeOrder.workStage === 'delivered' && (
                    <span className="px-4 py-2 bg-stone-warm text-ink-3 text-[10px] font-black uppercase tracking-widest rounded-xl">
                      Menunggu Tinjauan Buyer
                    </span>
                  )}

                  {user?.role === 'buyer' && activeOrder.status === 'paid' && activeOrder.escrowStatus === 'held' && activeOrder.workStage === 'delivered' && (
                    <button
                      onClick={() => handleReleaseEscrow(activeOrder.id)}
                      className="px-4 py-2 bg-success text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:brightness-90 transition-all shadow-md shadow-success/30"
                    >
                      Tinjau Hasil & Putuskan
                    </button>
                  )}

                  {user?.role === 'buyer' && activeOrder.status === 'paid' && activeOrder.escrowStatus === 'held' && activeOrder.workStage === 'not_started' && (
                    <span className="px-4 py-2 bg-stone-warm text-ink-3 text-[10px] font-black uppercase tracking-widest rounded-xl">
                      Menunggu Seller Memulai Pengerjaan
                    </span>
                  )}

                  {user?.role === 'buyer' && activeOrder.status === 'paid' && activeOrder.escrowStatus === 'held' && (activeOrder.workStage === 'in_progress' || activeOrder.workStage === 'revision_requested') && (
                    <span className="px-4 py-2 bg-brand/10 text-brand text-[10px] font-black uppercase tracking-widest rounded-xl">
                      {activeOrder.workStage === 'revision_requested' ? 'Seller Sedang Mengerjakan Revisi' : 'Seller Sedang Mengerjakan'}
                    </span>
                  )}

                  {user?.role === 'buyer' && activeOrder.status === 'paid' && activeOrder.escrowStatus !== 'held' && (
                    <button
                      onClick={() => handleSyncPaymentStatus(activeOrder.id)}
                      disabled={isSyncingPayment}
                      className="px-4 py-2 bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-amber-200 transition-all shadow-md disabled:opacity-50"
                      title="Pembayaran belum terverifikasi held di Midtrans. Cek ulang statusnya di sini."
                    >
                      {isSyncingPayment ? 'Mengecek...' : 'Cek Status Pembayaran'}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 bg-surface/20 custom-scrollbar">
              {(messages[activeChatId] || []).map((msg, idx) => {
                // Perataan mengikuti "siapa saya", bukan peran penjual/pembeli.
                // Sebelumnya memakai isSellerMsg sehingga pembeli melihat pesannya
                // sendiri di sisi lawan bicara. senderId selalu string hasil
                // normalisasi, jadi perbandingannya wajib lewat String().
                const isMe = String(msg.senderId) === String(user?.id);
                const alignRight = isMe;
                const avatarSaya = user?.avatar;
                const avatarLawan = recipient?.avatar;
                const namaSaya = user?.name;
                const namaLawan = recipient?.name;

                // Pemberitahuan sistem bukan ucapan seseorang, jadi ditaruh di
                // tengah alih-alih dirata kanan/kiri seperti gelembung chat.
                const isSistem = msg.type === 'payment_confirmation' || msg.type === 'payment';

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx(
                      "flex flex-col",
                      isSistem ? "items-center" : alignRight ? "items-end" : "items-start"
                    )}
                  >
                    {msg.type === 'offer' ? (
                      <div className="w-full max-w-sm bg-white rounded-3xl shadow-sm border border-stone-warm overflow-hidden mb-2">
                        <div className="p-6 bg-surface border-b border-stone-warm">
                          <div className="flex items-center justify-between mb-4">
                            <span className="badge-brand text-[10px] font-black uppercase tracking-widest">Custom Offer</span>
                            <Package className="h-4 w-4 text-brand" />
                          </div>
                          <h4 className="text-3xl font-heading font-black mb-2 tracking-tight text-ink">
                            Rp {(msg.offer as any)?.price?.toLocaleString?.('id-ID') ?? (msg.offer as any)?.price ?? '-'}
                          </h4>

                          <div className="flex items-center gap-4 text-ink-3 text-xs font-bold uppercase tracking-wider">
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3 w-3" />
                              {(msg.offer as any)?.deliveryTime ?? (msg.offer as any)?.delivery_time ?? '-'} Hari
                            </div>
                            <div className="flex items-center gap-1.5">
                              {(msg.offer as any)?.revisions ?? (msg.offer as any)?.revisions_limit ?? (msg.offer as any)?.revision_limit ?? null}
                              {((msg.offer as any)?.revisions ?? (msg.offer as any)?.revisions_limit ?? (msg.offer as any)?.revision_limit ?? null) === null ? 'Unlimited' : 'Perbaikan'}
                            </div>
                          </div>
                        </div>
                        <div className="p-6 space-y-5">
                          <p className="text-sm text-ink-2 font-medium leading-relaxed">{msg.offer?.description}</p>
                          <div className="pt-5 border-t border-stone-warm">
                            {msg.offer?.status === 'pending' ? (
                              isMe ? (
                                <button disabled className="w-full py-4 bg-stone-warm text-ink-4 rounded-2xl font-black text-sm uppercase tracking-widest">Sent & Pending</button>
                              ) : (
                                <div className="space-y-3">
                                  <button
                                    onClick={() => handleAcceptOffer(msg.id)}
                                    disabled={acceptingOfferId !== null || rejectingOfferId !== null}
                                    className="w-full py-5 bg-brand text-white rounded-2xl font-black text-lg shadow-xl shadow-brand/20 hover:bg-brand-dark transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                                  >
                                    {acceptingOfferId === msg.id ? 'Memproses...' : 'Terima & Bayar'}
                                  </button>
                                  <button
                                    onClick={() => handleRejectOffer(msg.id)}
                                    disabled={acceptingOfferId !== null || rejectingOfferId !== null}
                                    className="w-full py-3 bg-white border border-stone-warm text-ink-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:border-danger hover:text-danger transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                                  >
                                    {rejectingOfferId === msg.id ? 'Memproses...' : 'Tolak Penawaran'}
                                  </button>
                                </div>
                              )
                            ) : msg.offer?.status === 'rejected' ? (
                              <div className="w-full py-4 bg-danger/10 text-danger rounded-2xl font-black text-sm flex items-center justify-center gap-3 uppercase tracking-widest">
                                <X className="h-5 w-5" /> Penawaran Ditolak
                              </div>
                            ) : (
                              <div className="w-full py-4 bg-success/10 text-success rounded-2xl font-black text-sm flex items-center justify-center gap-3 uppercase tracking-widest">
                                <CheckCircle2 className="h-5 w-5" /> Penawaran Disetujui
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (msg.type === 'payment_confirmation' || msg.type === 'payment') ? (
                      <div className="w-full max-w-sm bg-white rounded-3xl shadow-sm border border-stone-warm overflow-hidden mb-4">
                        <div className="p-6 bg-success/10 border-b border-success/15">
                          <div className="flex items-center justify-between mb-3">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-success/15 text-success">
                              Status Pesanan
                            </span>
                            <ShieldCheck className="h-4 w-4 text-success" />
                          </div>
                          <h4 className="text-lg font-heading font-black mb-1 tracking-tight leading-snug text-ink">
                            {labelTahap(activeOrder).judul}
                          </h4>
                          <p className="text-xs text-ink-3 font-medium">
                            {labelTahap(activeOrder).ket}
                          </p>
                        </div>
                        <div className="p-6 space-y-5">
                          <p className="text-xs text-ink-2 font-medium leading-relaxed italic">
                            "{msg.message}"
                          </p>

                          <div className="pt-6 border-t border-stone-warm">
                            {activeOrder && activeOrder.status === 'paid' && activeOrder.workStage === 'delivered' ? (
                              user?.role === 'buyer' ? (
                                <div className="space-y-3">
                                  <button
                                    onClick={() => handleReleaseEscrow(activeOrder.id)}
                                    className="w-full py-4 bg-success hover:brightness-90 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-success/10 active:scale-95 duration-200"
                                  >
                                    Setujui & Rilis Pembayaran
                                  </button>
                                  <button
                                    onClick={() => setConfirmModal({ isOpen: true, orderId: activeOrder.id, step: 'revision_alert' })}
                                    className="w-full py-4 bg-stone-warm hover:bg-stone-warm text-ink-2 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 duration-200"
                                  >
                                    Minta Revisi
                                  </button>
                                </div>
                              ) : (
                                // Keterangan pasif, bukan tombol. Ikon jam juga tidak
                                // lagi berputar karena tidak ada proses berjalan.
                                <p className="flex items-center justify-center gap-2 text-xs font-semibold text-ink-3">
                                  <Clock className="h-4 w-4 text-ink-4 shrink-0" />
                                  Menunggu konfirmasi pembeli
                                </p>
                              )
                            ) : activeOrder && activeOrder.status === 'paid' ? (
                              <p className="text-center text-xs font-semibold text-ink-3">
                                {user?.role === 'seller'
                                  ? 'Kirim hasil pekerjaan lewat panel pesanan di atas.'
                                  : 'Menunggu penjual mengirim hasil pekerjaan.'}
                              </p>
                            ) : (
                              <div className="w-full py-4 bg-success/10 text-success rounded-2xl font-black text-xs flex items-center justify-center gap-2.5 uppercase tracking-widest border border-success/15">
                                <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                                Pekerjaan Selesai & Pembayaran Dirilis
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-3.5 max-w-[85%] items-start">
                        {!alignRight && <Avatar src={avatarLawan} nama={namaLawan} className="w-9 h-9 rounded-xl border border-stone-warm shadow-sm shrink-0" />}

                        {msg.message.startsWith('[FILE]') ? (() => {
                          const parts = msg.message.replace('[FILE]', '').split('|');
                          const url = parts[0] || '';
                          const name = parts[1] || 'File';
                          const size = Number(parts[2] || 0);
                          const isImage = /\.(jpeg|jpg|gif|png|webp|svg)/i.test(url);

                          if (isImage) {
                            return (
                              <div className="rounded-[2rem] overflow-hidden max-w-[280px] shadow-lg border border-stone-warm/50 bg-white p-2">
                                <a href={url} target="_blank" rel="noopener noreferrer" className="block relative group">
                                  <img src={url} alt={name} loading="lazy" className="w-full h-auto max-h-[200px] object-cover rounded-[1.5rem]" />
                                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center rounded-[1.5rem]">
                                    <span className="text-white text-xs font-bold bg-ink/60 px-3 py-1.5 rounded-full">Buka Foto</span>
                                  </div>
                                </a>
                              </div>
                            );
                          }

                          return (
                            <div className={clsx(
                              "px-6 py-4 rounded-[2rem] text-sm font-semibold leading-relaxed shadow-sm flex items-center gap-3 border bg-white max-w-sm",
                              alignRight ? "border-brand/10" : "border-stone-warm"
                            )}>
                              <div className="w-10 h-10 rounded-xl bg-surface text-ink-3 flex items-center justify-center shrink-0">
                                <FileIcon className="h-5 w-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-ink text-xs font-black truncate">{name}</p>
                                <p className="text-ink-4 text-[10px] font-bold mt-0.5 uppercase">
                                  {(size / 1024).toFixed(1)} KB • FILE
                                </p>
                              </div>
                              <a
                                href={url}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 hover:bg-surface rounded-lg text-ink-4 hover:text-brand transition-all shrink-0"
                              >
                                <Download className="h-5 w-5" />
                              </a>
                            </div>
                          );
                        })() : (
                          <div className={clsx(
                            "px-6 py-4 rounded-[2rem] text-sm font-semibold leading-relaxed shadow-sm",
                            alignRight ? "bg-brand text-white rounded-tr-none shadow-brand/10" : "bg-stone-warm text-ink rounded-tl-none"
                          )}>
                            {msg.message}
                          </div>
                        )}

                        {alignRight && <Avatar src={avatarSaya} nama={namaSaya} className="w-9 h-9 rounded-xl border border-stone-warm shadow-sm shrink-0" />}
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-ink-4 mt-1.5 uppercase tracking-widest px-4">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </motion.div>
                )
              })}
            </div>

            <div className="px-8 py-5 border-t border-surface bg-white flex flex-col gap-4">
              {attachedService && (
                <div className="p-4 bg-brand/5 border border-brand/10 rounded-2xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img src={attachedService.thumbnail} loading="lazy" className="w-12 h-12 rounded-xl object-cover border border-stone-warm" />
                    <div>
                      <p className="text-[10px] font-black text-brand uppercase tracking-widest">Menanyakan Jasa</p>
                      <h4 className="text-xs font-bold text-ink truncate max-w-[200px] md:max-w-md">{attachedService.title}</h4>
                      <p className="text-xs font-bold text-brand mt-0.5">Rp {attachedService.price.toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={async () => {
                        try {
                          const text = `Halo, saya ingin bertanya tentang jasa Anda: "${attachedService.title}" (Rp ${attachedService.price.toLocaleString('id-ID')}). Apakah jasa ini ready?`;
                          const sent = await chatService.sendMessage(activeChatId!, { message: text, type: 'text' });
                          setMessages(prev => ({
                            ...prev,
                            [activeChatId!]: [...(prev[activeChatId!] || []), sent]
                          }));
                          setAttachedService(null);
                        } catch (err) {
                          console.error('Failed to send service info:', err);
                        }
                      }}
                      className="px-4 py-2 bg-brand text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-dark transition-all shadow-md shadow-brand/10"
                    >
                      Kirim Info Jasa
                    </button>
                    <button
                      onClick={() => setAttachedService(null)}
                      className="p-2 hover:bg-stone-warm rounded-xl text-ink-4 hover:text-ink-2 transition-all"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {!isOfferModalOpen && user?.role === 'seller' && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
                  {activeOrder && activeOrder.status === 'paid' && activeOrder.workStage !== 'delivered' && (
                    <button
                      type="button"
                      onClick={() => setDeliveryModal({ isOpen: true, note: '', fileUrl: '', fileName: '', fileSize: 0, isUploading: false })}
                      className="px-5 py-2.5 bg-success text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:brightness-90 transition-all shadow-lg shadow-success/30 shrink-0"
                    >
                      <CheckCircle2 className="h-4 w-4" /> {activeOrder.workStage === 'revision_requested' ? 'Kirim Hasil Revisi' : 'Kirim Hasil Pekerjaan'}
                    </button>
                  )}
                  <button
                    onClick={() => setIsOfferModalOpen(true)}
                    className="px-5 py-2.5 bg-brand text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-brand-dark transition-all shadow-lg shadow-brand/20"
                  >
                    <Package className="h-4 w-4" /> Custom Offer
                  </button>
                  <button className="px-5 py-2.5 bg-surface text-ink-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-stone-warm transition-all">
                    Minta Brief
                  </button>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-4 bg-surface rounded-2xl text-ink-4 hover:text-brand hover:bg-brand/5 transition-all"
                >
                  <Paperclip className="h-6 w-6" />
                </button>
                <div className="flex-1 group">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Tulis pesan untuk membangun kolaborasi..."
                    className="w-full px-8 py-5 bg-surface border-none rounded-[2.5rem] text-sm font-bold focus:ring-4 focus:ring-brand/10 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="p-5 bg-ink text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  <Send className="h-6 w-6" />
                </button>
              </form>
            </div>
          </>
        )}

          {isOfferModalOpen && (
            <div className="absolute inset-0 z-50 flex justify-end">
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsOfferModalOpen(false)}
                className="absolute inset-0 bg-ink/40 backdrop-blur-md"
              />
              <motion.div
                initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                className="w-full max-w-md bg-white h-full relative z-10 shadow-2xl flex flex-col rounded-l-[3rem]"
              >
                <div className="p-10 border-b border-surface flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand/10 text-brand rounded-2xl flex items-center justify-center">
                      <Plus className="h-6 w-6" />
                    </div>
                    <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">Penawaran</h3>
                  </div>
                  <button onClick={() => setIsOfferModalOpen(false)} className="p-3 hover:bg-surface rounded-2xl">
                    <X className="h-7 w-7 text-ink-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-ink-4 uppercase tracking-widest">Detail Pekerjaan</label>
                    <textarea
                      className="w-full p-6 bg-surface rounded-3xl border-none focus:ring-4 focus:ring-brand/10 text-sm min-h-[150px] font-bold"
                      placeholder="Tulis apa saja yang akan dikerjakan..."
                      value={offerDesc}
                      onChange={(e) => setOfferDesc(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-ink-4 uppercase tracking-widest">Harga (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        placeholder="0"
                        value={offerPrice}
                        onChange={(e) => setOfferPrice(e.target.value)}
                        className="w-full p-4 bg-surface rounded-2xl border-none focus:ring-4 focus:ring-brand/10 text-base font-black"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-ink-4 uppercase tracking-widest">Waktu (Hari)</label>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        placeholder="1"
                        value={offerDelivery}
                        onChange={(e) => setOfferDelivery(e.target.value)}
                        className="w-full p-4 bg-surface rounded-2xl border-none focus:ring-4 focus:ring-brand/10 text-base font-black"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-ink-4 uppercase tracking-widest">Revisi</label>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        placeholder="0"
                        value={offerRevisions}
                        onChange={(e) => setOfferRevisions(e.target.value)}
                        className="w-full p-4 bg-surface rounded-2xl border-none focus:ring-4 focus:ring-brand/10 text-base font-black"
                      />
                    </div>
                  </div>

                  <div className="p-8 bg-ink rounded-[2rem] border border-white/10 flex items-start gap-4">
                    <AlertCircle className="h-6 w-6 text-brand shrink-0" />
                    <p className="text-[11px] font-bold text-ink-4 leading-relaxed uppercase tracking-wider">
                      Escrow JASAQ menjamin keamanan transaksi. Jangan berikan alamat email atau nomor telepon pribadi.
                    </p>
                  </div>
                </div>

                <div className="p-10 border-t border-surface">
                  <button
                    onClick={() => {
                      // isian hanya dikosongkan bila pengiriman berhasil (di handleCreateOffer)
                      handleCreateOffer({
                        price: Number(offerPrice),
                        deliveryTime: Number(offerDelivery),
                        revisions: offerRevisions !== '' ? Number(offerRevisions) : undefined,
                        description: offerDesc
                      });
                    }}
                    className="w-full py-6 bg-brand text-white rounded-[2.5rem] font-black text-xl shadow-2xl shadow-brand/20 hover:bg-brand-dark transition-all transform active:scale-95"
                  >
                    Kirim Sekarang
                  </button>
                </div>
              </motion.div>
            </div>
          )}

        {/* Review Modal */}
          {isReviewModalOpen && (
            <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl space-y-6 relative border border-stone-warm"
              >
                <button
                  onClick={() => setIsReviewModalOpen(false)}
                  className="absolute top-6 right-6 p-2 hover:bg-stone-warm rounded-full text-ink-4 hover:text-ink-2 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="text-center space-y-2">
                  <div className="w-16 h-16 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-500 mx-auto">
                    <Star className="h-8 w-8 fill-current" />
                  </div>
                  <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">Berikan Ulasan Anda</h3>
                  <p className="text-xs text-ink-4 font-medium">Bantu seller meningkatkan kualitas pekerjaannya dengan memberikan rating dan masukan jujur.</p>
                </div>

                <form onSubmit={handleSubmitReview} className="space-y-6">
                  {/* Star Rating Selector */}
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={clsx(
                            "h-8 w-8 transition-colors",
                            star <= rating ? "fill-yellow-400 text-yellow-400" : "text-stone-warm"
                          )}
                        />
                      </button>
                    ))}
                  </div>

                  {/* Comment Box */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-ink-4 uppercase tracking-widest">Komentar / Ulasan</label>
                    <textarea
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Tulis ulasan Anda tentang hasil pekerjaan seller..."
                      className="w-full p-4 bg-surface rounded-2xl text-sm font-semibold border-none focus:ring-2 focus:ring-brand placeholder-ink-4"
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full py-4 bg-brand hover:bg-brand-dark text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand/20 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isSubmittingReview ? 'Mengirim...' : 'Kirim Ulasan'}
                  </button>
                </form>
              </motion.div>
            </div>
          )}

        {/* Custom Confirmation Message Box Modal */}
          {confirmModal.isOpen && (
            <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl space-y-8 relative border border-stone-warm/50 text-center"
              >
                <button
                  onClick={() => setConfirmModal({ isOpen: false, orderId: '', step: 'satisfaction' })}
                  className="absolute top-6 right-6 p-2 hover:bg-stone-warm rounded-full text-ink-4 hover:text-ink-2 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>

                {confirmModal.step === 'satisfaction' && (
                  <div className="space-y-6">
                    <div className="w-16 h-16 bg-brand/10 text-brand rounded-2xl flex items-center justify-center mx-auto shadow-md shadow-brand/5">
                      <HelpCircle className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">Konfirmasi Pekerjaan</h3>
                      <p className="text-sm font-medium text-ink-3 leading-relaxed">
                        Apakah hasil pekerjaan dari Seller telah sesuai dengan yang Anda harapkan dan sesuai pesanan?
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <button
                        onClick={() => setConfirmModal(prev => ({ ...prev, step: 'final_confirm' }))}
                        className="py-4 bg-success hover:brightness-90 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg shadow-success/15 hover:scale-105 active:scale-95 duration-200"
                      >
                        Ya, Sesuai
                      </button>
                      <button
                        onClick={() => setConfirmModal(prev => ({ ...prev, step: 'revision_alert' }))}
                        className="py-4 bg-stone-warm hover:bg-stone-warm text-ink-2 rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:scale-105 active:scale-95 duration-200"
                      >
                        Tidak Sesuai
                      </button>
                    </div>
                  </div>
                )}

                {confirmModal.step === 'final_confirm' && (
                  <div className="space-y-6">
                    <div className="w-16 h-16 bg-success/10 text-success rounded-2xl flex items-center justify-center mx-auto shadow-md shadow-success/10">
                      <ShieldCheck className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">Rilis Pembayaran</h3>
                      <p className="text-sm font-medium text-ink-3 leading-relaxed">
                        Anda akan menyetujui penyelesaian proyek ini dan melepaskan pembayaran penuh ke Seller. Tindakan ini tidak dapat dibatalkan.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <button
                        disabled={isReleasing}
                        onClick={executeReleaseEscrow}
                        className="py-4 bg-success hover:brightness-90 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg shadow-success/15 disabled:opacity-50 hover:scale-105 active:scale-95 duration-200"
                      >
                        {isReleasing ? 'Memproses...' : 'Ya, Rilis'}
                      </button>
                      <button
                        onClick={() => setConfirmModal({ isOpen: false, orderId: '', step: 'satisfaction' })}
                        className="py-4 bg-stone-warm hover:bg-stone-warm text-ink-2 rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:scale-105 active:scale-95 duration-200"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                {confirmModal.step === 'revision_alert' && (
                  <div className="space-y-6 text-left">
                    <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto shadow-md shadow-amber-50">
                      <AlertCircle className="h-8 w-8" />
                    </div>
                    <div className="space-y-2 text-center">
                      <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">Ajukan Revisi Kerja</h3>
                      <p className="text-sm font-medium text-ink-3 leading-relaxed">
                        Dana Anda tetap aman di Escrow JASAQ. Jelaskan bagian mana yang perlu disesuaikan Seller.
                      </p>
                      {activeOrder?.revisionLimit != null && (
                        <p className="text-xs font-bold text-amber-600">
                          Revisi ke-{(activeOrder.revisionCount ?? 0) + 1} dari {activeOrder.revisionLimit}
                        </p>
                      )}
                    </div>

                    <textarea
                      value={revisionNote}
                      onChange={(e) => setRevisionNote(e.target.value)}
                      placeholder="Contoh: Tolong ganti warna header jadi biru dan perbesar ukuran logo."
                      rows={4}
                      className="w-full px-4 py-3 bg-surface border border-stone-warm rounded-2xl text-sm font-medium focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all resize-none"
                    />

                    <div className="flex gap-3">
                      <button
                        onClick={() => { setConfirmModal({ isOpen: false, orderId: '', step: 'satisfaction' }); setRevisionNote(''); }}
                        className="flex-1 py-4 bg-stone-warm hover:bg-stone-warm text-ink-2 rounded-2xl font-black text-sm uppercase tracking-widest transition-all"
                      >
                        Batal
                      </button>
                      <button
                        disabled={isRequestingRevision || !revisionNote.trim()}
                        onClick={handleSubmitRevisionRequest}
                        className="flex-1 py-4 bg-brand hover:bg-brand-dark text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand/20 transition-all disabled:opacity-50"
                      >
                        {isRequestingRevision ? 'Mengirim...' : 'Kirim Permintaan'}
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}

        {/* Delivery Modal — seller submits (or resubmits) finished work */}
          {deliveryModal.isOpen && (
            <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl space-y-6 relative border border-stone-warm/50"
              >
                <button
                  onClick={() => setDeliveryModal({ isOpen: false, note: '', fileUrl: '', fileName: '', fileSize: 0, isUploading: false })}
                  className="absolute top-6 right-6 p-2 hover:bg-stone-warm rounded-full text-ink-4 hover:text-ink-2 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="space-y-2">
                  <h3 className="text-xl font-heading font-black text-ink tracking-tight">
                    {activeOrder?.workStage === 'revision_requested' ? 'Kirim Hasil Revisi' : 'Kirim Hasil Pekerjaan'}
                  </h3>
                  <p className="text-sm font-medium text-ink-3 leading-relaxed">
                    Tuliskan ringkasan pekerjaan yang telah diselesaikan. Buyer akan menerima notifikasi untuk meninjaunya.
                  </p>
                  {activeOrder?.workStage === 'revision_requested' && activeOrder?.revisionNote && (
                    <div className="p-3 bg-amber-50 border border-amber-100 rounded-2xl text-xs text-amber-800 font-medium">
                      <span className="font-black uppercase tracking-wider block mb-1">Permintaan revisi Buyer:</span>
                      {activeOrder.revisionNote}
                    </div>
                  )}
                </div>

                <textarea
                  value={deliveryModal.note}
                  onChange={(e) => setDeliveryModal(prev => ({ ...prev, note: e.target.value }))}
                  placeholder="Contoh: Website sudah selesai dikerjakan sesuai spesifikasi, silakan ditinjau."
                  rows={4}
                  className="w-full px-4 py-3 bg-surface border border-stone-warm rounded-2xl text-sm font-medium focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all resize-none"
                />

                <div>
                  <label className="text-[10px] font-black text-ink-4 uppercase tracking-widest">Lampiran (opsional)</label>
                  <input
                    type="file"
                    onChange={handleDeliveryFileChange}
                    disabled={deliveryModal.isUploading}
                    className="mt-1 w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand/10 file:text-brand file:font-bold file:text-xs"
                  />
                  {deliveryModal.isUploading && <p className="text-xs text-ink-4 mt-1">Mengunggah...</p>}
                  {deliveryModal.fileUrl && !deliveryModal.isUploading && (
                    <p className="text-xs text-success font-semibold mt-1">{deliveryModal.fileName}</p>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setDeliveryModal({ isOpen: false, note: '', fileUrl: '', fileName: '', fileSize: 0, isUploading: false })}
                    className="flex-1 py-4 bg-stone-warm hover:bg-stone-warm text-ink-2 rounded-2xl font-black text-xs uppercase tracking-wider transition-all"
                  >
                    Batal
                  </button>
                  <button
                    disabled={isDelivering || deliveryModal.isUploading || !deliveryModal.note.trim()}
                    onClick={handleSubmitDelivery}
                    className="flex-1 py-4 bg-brand hover:bg-brand-dark text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-brand/10 transition-all disabled:opacity-50"
                  >
                    {isDelivering ? 'Mengirim...' : 'Kirim'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}

        {/* Custom Review Success Message Box Modal */}
          {isReviewSuccessOpen && (
            <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl space-y-8 relative border border-stone-warm/50 text-center"
              >
                <div className="space-y-6">
                  <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto shadow-lg shadow-success/80 animate-bounce">
                    <CheckCircle2 className="h-10 w-10 fill-current text-white bg-success rounded-full" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">Ulasan Terkirim!</h3>
                    <p className="text-sm font-medium text-ink-3 leading-relaxed px-4">
                      Terima kasih atas ulasan Anda! Kontribusi Anda sangat berharga bagi peningkatan kualitas Seller di platform JASAQ.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => setIsReviewSuccessOpen(false)}
                      className="w-full py-4 bg-success hover:brightness-90 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-success/30 transition-all hover:scale-[1.02] active:scale-98 duration-200"
                    >
                      Selesai
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}

        {/* Custom Completion Request Success Message Box Modal */}
          {isCompletionSuccessOpen && (
            <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl space-y-8 relative border border-stone-warm/50 text-center"
              >
                <div className="space-y-6">
                  <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto shadow-lg shadow-success/80 animate-bounce">
                    <CheckCircle2 className="h-10 w-10 fill-current text-white bg-success rounded-full" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">Hasil Pekerjaan Terkirim!</h3>
                    <p className="text-sm font-medium text-ink-3 leading-relaxed px-4">
                      Buyer telah menerima notifikasi dan dapat meninjau hasil pekerjaan Anda untuk melanjutkan ke persetujuan atau permintaan revisi.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => setIsCompletionSuccessOpen(false)}
                      className="w-full py-4 bg-success hover:brightness-90 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-success/30 transition-all hover:scale-[1.02] active:scale-98 duration-200"
                    >
                      Selesai
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}

        {/* Midtrans Payment Modal */}
          {paymentModal.isOpen && (
            <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl space-y-6 relative border border-stone-warm/50"
              >
                <div>
                  <h3 className="text-2xl font-heading font-black text-ink tracking-tighter">
                    Proses Pembayaran
                  </h3>
                  <p className="text-sm text-ink-3 mt-2">
                    Silakan selesaikan pembayaran melalui Midtrans
                  </p>
                </div>

                <div className="bg-surface p-4 rounded-2xl border border-stone-warm space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-ink-3">Jumlah Pembayaran</span>
                    <span className="font-bold text-ink">
                      Rp {paymentModal.amount.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink-3">Biaya Platform (5%)</span>
                    <span className="font-bold text-ink">
                      Rp {(paymentModal.amount * 0.05).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-stone-warm flex justify-between">
                    <span className="font-bold text-ink">Total</span>
                    <span className="font-black text-brand text-lg">
                      Rp {(paymentModal.amount * 1.05).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <div className="bg-surface p-4 rounded-2xl border border-stone-warm space-y-3">
                  <div className="flex items-center gap-3 text-success">
                    <ShieldCheck className="h-5 w-5 shrink-0" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Aman & Terpercaya</span>
                  </div>
                  <p className="text-[10px] text-ink-3 leading-normal">
                    Dana Anda aman di Escrow JASAQ. Pembayaran hanya akan diteruskan ke penjual setelah Anda mengonfirmasi hasil pekerjaan.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setPaymentModal({
                      isOpen: false,
                      orderId: null,
                      amount: 0,
                      snapToken: null
                    })}
                    className="flex-1 py-3 bg-stone-warm hover:bg-stone-warm text-ink rounded-2xl font-bold text-sm transition-all"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleProcessPayment}
                    disabled={isPaymentProcessing}
                    className="flex-1 py-3 bg-brand hover:bg-brand-dark text-white rounded-2xl font-bold text-sm shadow-lg shadow-brand/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isPaymentProcessing ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" /> Proses...
                      </>
                    ) : (
                      'Bayar Sekarang'
                    )}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
      </div>
    </div>
  );
}
