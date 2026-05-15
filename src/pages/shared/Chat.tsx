import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Send, Paperclip, MoreVertical, ShieldCheck, 
  Clock, Package, CheckCircle2, User, Search,
  ChevronLeft, Trash2, Sliders, Briefcase, DollarSign,
  Calendar, RotateCcw, X, Plus, AlertCircle, MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../App';
import { MOCK_USERS, SERVICES } from '../../lib/mockData';
import { Message, ChatOffer } from '../../types';
import { clsx } from 'clsx';

export default function Chat() {
  const { userId: urlUserId } = useParams();
  const { user } = useApp();
  const navigate = useNavigate();
  const [activeChatId, setActiveChatId] = useState<string | null>(urlUserId || null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [newMessage, setNewMessage] = useState('');
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sync activeChatId with URL
  useEffect(() => {
    if (urlUserId) setActiveChatId(urlUserId);
  }, [urlUserId]);

  const recipient = MOCK_USERS.find(u => u.id === activeChatId);

  // Simulated conversations list
  const conversations = MOCK_USERS.filter(u => u.id !== user?.id).slice(0, 5);

  // Initial messages for the mock conversations
  useEffect(() => {
    const initialMessages: Record<string, Message[]> = {};
    conversations.forEach(u => {
      initialMessages[u.id] = [
        {
          id: `initial-${u.id}`,
          senderId: u.id,
          receiverId: user!.id,
          message: `Halo ${user?.name}! Ada yang bisa saya bantu?`,
          isRead: true,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          type: 'text'
        }
      ];
    });
    setMessages(initialMessages);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeChatId]);

  const handleSendMessage = (e?: any) => {
    e?.preventDefault();
    if (!newMessage.trim() || !activeChatId) return;

    const msg: Message = {
      id: Date.now().toString(),
      senderId: user!.id,
      receiverId: activeChatId,
      message: newMessage,
      isRead: false,
      createdAt: new Date().toISOString(),
      type: 'text'
    };

    setMessages(prev => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), msg]
    }));
    setNewMessage('');

    // Simulate auto-reply
    setTimeout(() => {
        const reply: Message = {
            id: (Date.now() + 1).toString(),
            senderId: activeChatId,
            receiverId: user!.id,
            message: "Oke kak, akan segera saya tinjau permintaannya.",
            isRead: false,
            createdAt: new Date().toISOString(),
            type: 'text'
        };
        setMessages(prev => ({
          ...prev,
          [activeChatId]: [...(prev[activeChatId] || []), reply]
        }));
    }, 1500);
  };

  const handleCreateOffer = (offer: Partial<ChatOffer>) => {
    if (!activeChatId) return;
    const offerMsg: Message = {
        id: Date.now().toString(),
        senderId: user!.id,
        receiverId: activeChatId,
        message: 'Saya mengirimkan penawaran khusus.',
        isRead: false,
        createdAt: new Date().toISOString(),
        type: 'offer',
        offer: {
            id: 'offer-' + Date.now(),
            price: offer.price || 0,
            deliveryTime: offer.deliveryTime || 1,
            description: offer.description || '',
            status: 'pending'
        }
    };
    setMessages(prev => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), offerMsg]
    }));
    setIsOfferModalOpen(false);
  };

  const handleAcceptOffer = (messageId: string) => {
    if (!activeChatId) return;
    setMessages(prev => ({
      ...prev,
      [activeChatId]: prev[activeChatId].map(m => {
        if (m.id === messageId && m.offer) {
            return { ...m, offer: { ...m.offer, status: 'accepted' } };
        }
        return m;
      })
    }));

    setTimeout(() => {
        const confirmation: Message = {
            id: 'pay-' + Date.now(),
            senderId: 'system',
            receiverId: user!.id,
            message: 'Dana telah diamankan di Escrow JASAQ. Seller mulai bekerja.',
            isRead: false,
            createdAt: new Date().toISOString(),
            type: 'payment_confirmation'
        };
        setMessages(prev => ({
          ...prev,
          [activeChatId]: [...prev[activeChatId], confirmation]
        }));
    }, 1500);
  };

  return (
    <div className="flex h-[calc(100vh-80px)] bg-slate-50 overflow-hidden">
      {/* Sidebar List Chat */}
      <div className={clsx(
        "bg-white border-r border-slate-100 flex flex-col transition-all duration-300",
        activeChatId ? "hidden md:flex w-96" : "w-full md:w-96"
      )}>
        <div className="p-6 border-b border-slate-50 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-heading font-black text-slate-900 tracking-tighter">Pesan</h2>
              <div className="flex gap-2">
                <button className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-brand"><Sliders className="h-4 w-4" /></button>
                <button className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-brand"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-brand transition-colors" />
                <input 
                    type="text" 
                    placeholder="Cari user atau jasa..." 
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 rounded-2xl text-xs font-bold border-none focus:ring-2 focus:ring-brand"
                />
            </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
            {conversations.map(u => {
              const lastMsg = messages[u.id]?.[messages[u.id].length - 1];
              return (
                <div 
                  key={u.id} 
                  onClick={() => setActiveChatId(u.id)}
                  className={clsx(
                    "p-5 flex items-center gap-4 cursor-pointer transition-all border-b border-slate-50/50 hover:bg-slate-50",
                    activeChatId === u.id && "bg-brand/5 border-r-4 border-r-brand shadow-inner"
                  )}
                >
                    <div className="relative">
                      <img src={u.avatar} className="w-14 h-14 rounded-2xl shadow-sm object-cover" />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-white"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                            <h4 className="font-black text-sm text-slate-900 truncate tracking-tight">{u.name}</h4>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                              {lastMsg ? new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Baru'}
                            </span>
                        </div>
                        <p className={clsx(
                          "text-xs truncate font-medium",
                          activeChatId === u.id ? "text-brand" : "text-slate-500"
                        )}>
                          {lastMsg ? lastMsg.message : "Mulai percakapan baru..."}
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
        !activeChatId && "hidden md:flex items-center justify-center bg-slate-50/50"
      )}>
        {!activeChatId ? (
          <div className="text-center space-y-6 max-w-sm">
            <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center mx-auto ring-8 ring-slate-100">
               <MessageSquare className="h-10 w-10 text-slate-300" />
            </div>
            <div>
              <h3 className="text-2xl font-heading font-black text-slate-900 tracking-tighter">Pilih Percakapan</h3>
              <p className="text-sm text-slate-400 font-medium leading-relaxed mt-2">Pilih salah satu kontak di samping untuk mulai berdiskusi tentang proyek Anda.</p>
            </div>
          </div>
        ) : (
          <>
            <header className="p-5 border-b border-slate-50 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveChatId(null)} className="md:hidden p-2 hover:bg-slate-100 rounded-xl">
                    <ChevronLeft className="h-5 w-5 text-slate-600" />
                </button>
                <div className="relative">
                    <img src={recipient?.avatar} alt="" className="w-12 h-12 rounded-xl border border-slate-100 shadow-sm" />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <h3 className="font-heading font-black text-slate-900 leading-none mb-1">{recipient?.name}</h3>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Online</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-3 hover:bg-slate-50 rounded-xl text-slate-400 border border-transparent hover:border-slate-100 transition-all"><Search className="h-5 w-5" /></button>
                <button className="p-3 hover:bg-slate-50 rounded-xl text-slate-400 border border-transparent hover:border-slate-100 transition-all"><MoreVertical className="h-5 w-5" /></button>
              </div>
            </header>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/20 custom-scrollbar">
              {(messages[activeChatId] || []).map((msg, idx) => {
                const isMe = msg.senderId === user?.id;
                
                return (
                  <motion.div 
                    key={msg.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx(
                      "flex flex-col",
                      isMe ? "items-end" : "items-start"
                    )}
                  >
                    {msg.type === 'offer' ? (
                        <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden mb-2">
                            <div className="p-8 bg-slate-900 text-white relative">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-brand/20 rounded-full blur-3xl"></div>
                                <div className="flex items-center justify-between mb-6 relative z-10">
                                    <span className="px-3 py-1 bg-brand text-white rounded-full text-[9px] font-black uppercase tracking-widest">Custom Offer</span>
                                    <Package className="h-5 w-5 text-brand" />
                                </div>
                                <h4 className="text-4xl font-heading font-black mb-2 tracking-tighter">Rp {msg.offer?.price.toLocaleString('id-ID')}</h4>
                                <div className="flex items-center gap-4 text-slate-400 text-xs font-bold uppercase tracking-wider">
                                  <div className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> {msg.offer?.deliveryTime} Hari</div>
                                  <div className="flex items-center gap-1.5"><RotateCcw className="h-3 w-3" /> Unlimited</div>
                                </div>
                            </div>
                            <div className="p-8 space-y-6">
                                <p className="text-sm text-slate-600 font-medium leading-relaxed">{msg.offer?.description}</p>
                                <div className="pt-6 border-t border-slate-50">
                                    {msg.offer?.status === 'pending' ? (
                                        isMe ? (
                                            <button disabled className="w-full py-4 bg-slate-100 text-slate-400 rounded-2xl font-black text-sm uppercase tracking-widest">Sent & Pending</button>
                                        ) : (
                                            <button 
                                                onClick={() => handleAcceptOffer(msg.id)}
                                                className="w-full py-5 bg-brand text-white rounded-2xl font-black text-lg shadow-xl shadow-brand/20 hover:bg-brand-dark transition-all active:scale-95"
                                            >
                                                Terima & Bayar
                                            </button>
                                        )
                                    ) : (
                                        <div className="w-full py-4 bg-emerald-50 text-emerald-600 rounded-2xl font-black text-sm flex items-center justify-center gap-3 uppercase tracking-widest">
                                            <CheckCircle2 className="h-5 w-5" /> Penawaran Disetujui
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : msg.type === 'payment_confirmation' ? (
                        <div className="w-full max-w-sm flex items-center gap-4 p-5 bg-emerald-50 border border-emerald-100 rounded-3xl mb-4">
                            <div className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-emerald-200">
                                <ShieldCheck className="h-7 w-7" />
                            </div>
                            <p className="text-[11px] font-black text-emerald-800 leading-relaxed uppercase tracking-wider">{msg.message}</p>
                        </div>
                    ) : (
                        <div className="flex gap-4 max-w-[85%]">
                            {!isMe && <img src={recipient?.avatar} className="w-9 h-9 rounded-xl border border-slate-100 mt-auto shadow-sm" />}
                            <div className={clsx(
                                "px-6 py-4 rounded-[2rem] text-sm font-medium leading-relaxed shadow-sm",
                                isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-white text-slate-700 rounded-tl-none border border-slate-100"
                            )}>
                                {msg.message}
                            </div>
                        </div>
                    )}
                    <span className="text-[9px] font-black text-slate-300 mt-2 uppercase tracking-[0.2em] px-4">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </motion.div>
                )
              })}
            </div>

            <div className="px-8 py-5 border-t border-slate-50 bg-white flex flex-col gap-4">
                 {!isOfferModalOpen && user?.role === 'seller' && (
                    <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
                        <button 
                            onClick={() => setIsOfferModalOpen(true)}
                            className="px-5 py-2.5 bg-brand text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-brand-dark transition-all shadow-lg shadow-brand/20"
                        >
                            <Package className="h-4 w-4" /> Custom Offer
                        </button>
                        <button className="px-5 py-2.5 bg-slate-50 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">
                            Minta Brief
                        </button>
                    </div>
                 )}

                <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                    <button type="button" className="p-4 bg-slate-50 rounded-2xl text-slate-400 hover:text-brand hover:bg-brand/5 transition-all">
                        <Paperclip className="h-6 w-6" />
                    </button>
                    <div className="flex-1 group">
                        <input 
                            type="text" 
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Tulis pesan untuk membangun kolaborasi..." 
                            className="w-full px-8 py-5 bg-slate-50 border-none rounded-[2.5rem] text-sm font-bold focus:ring-4 focus:ring-brand/10 transition-all"
                        />
                    </div>
                    <button 
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="p-5 bg-slate-900 text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                    >
                        <Send className="h-6 w-6" />
                    </button>
                </form>
            </div>
          </>
        )}

        <AnimatePresence>
            {isOfferModalOpen && (
                <div className="absolute inset-0 z-50 flex justify-end">
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={() => setIsOfferModalOpen(false)}
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                    />
                    <motion.div 
                        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                        className="w-full max-w-md bg-white h-full relative z-10 shadow-2xl flex flex-col rounded-l-[3rem]"
                    >
                        <div className="p-10 border-b border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-brand/10 text-brand rounded-2xl flex items-center justify-center">
                                    <Plus className="h-6 w-6" />
                                </div>
                                <h3 className="text-2xl font-heading font-black text-slate-900 tracking-tighter">Penawaran</h3>
                            </div>
                            <button onClick={() => setIsOfferModalOpen(false)} className="p-3 hover:bg-slate-50 rounded-2xl">
                                <X className="h-7 w-7 text-slate-300" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Detail Pekerjaan</label>
                                <textarea 
                                    className="w-full p-6 bg-slate-50 rounded-3xl border-none focus:ring-4 focus:ring-brand/10 text-sm min-h-[150px] font-bold"
                                    placeholder="Tulis apa saja yang akan dikerjakan..."
                                    id="offer-desc"
                                ></textarea>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Harga (Rp)</label>
                                    <input 
                                        type="number" id="offer-price"
                                        placeholder="0"
                                        className="w-full p-5 bg-slate-50 rounded-2xl border-none focus:ring-4 focus:ring-brand/10 text-lg font-black"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Waktu (Hari)</label>
                                    <input 
                                        type="number" id="offer-delivery"
                                        placeholder="1"
                                        className="w-full p-5 bg-slate-50 rounded-2xl border-none focus:ring-4 focus:ring-brand/10 text-lg font-black"
                                    />
                                </div>
                            </div>

                            <div className="p-8 bg-slate-900 rounded-[2rem] border border-white/10 flex items-start gap-4">
                                <AlertCircle className="h-6 w-6 text-brand shrink-0" />
                                <p className="text-[11px] font-bold text-slate-400 leading-relaxed uppercase tracking-wider">
                                    Escrow JASAQ menjamin keamanan transaksi. Jangan berikan alamat email atau nomor telepon pribadi.
                                </p>
                            </div>
                        </div>

                        <div className="p-10 border-t border-slate-50">
                             <button 
                                onClick={() => {
                                    const price = (document.getElementById('offer-price') as HTMLInputElement).value;
                                    const time = (document.getElementById('offer-delivery') as HTMLInputElement).value;
                                    const desc = (document.getElementById('offer-desc') as HTMLTextAreaElement).value;
                                    handleCreateOffer({ price: Number(price), deliveryTime: Number(time), description: desc });
                                }}
                                className="w-full py-6 bg-brand text-white rounded-[2.5rem] font-black text-xl shadow-2xl shadow-brand/20 hover:bg-brand-dark transition-all transform active:scale-95"
                             >
                                Kirim Sekarang
                             </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
}
