import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import { Star, Clock, RotateCcw, ShieldCheck, Heart, Share2, ChevronRight, MessageCircle, MapPin, Calendar } from 'lucide-react';
import { SERVICES, MOCK_USERS, CATEGORIES } from '../../lib/mockData';
import { useApp } from '../../App';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'motion/react';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { user } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('deskripsi');
  
  // Logic to find service in both mock and local storage
  const service = useMemo(() => {
    const localServices = JSON.parse(localStorage.getItem('jasaq_local_services') || '[]');
    const allServices = [...localServices, ...SERVICES];
    return allServices.find(s => s.slug === slug);
  }, [slug]);

  // Flexibility for seller info
  const seller = useMemo(() => {
    if (!service) return null;
    const serviceUserId = (service as any).userId || (service as any).sellerId;
    const mockSeller = MOCK_USERS.find(u => u.id === serviceUserId);
    if (mockSeller) return mockSeller;
    
    return {
      name: (service as any).sellerName || 'Seller',
      avatar: (service as any).sellerAvatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100',
      bio: (service as any).description?.slice(0, 100) + '...',
      id: serviceUserId
    };
  }, [service]);

  const category = CATEGORIES.find(c => c.id === (service?.categoryId || (service as any).category));

  if (!service) return <div className="p-20 text-center font-heading text-2xl">Jasa tidak ditemukan</div>;

  const tabs = [
    { id: 'deskripsi', label: 'Deskripsi' },
    { id: 'seller', label: 'Tentang Penjual' },
    { id: 'ulasan', label: 'Ulasan (120)' }
  ];

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2 text-xs text-slate-400 font-medium">
          <Link to="/" className="hover:text-brand">Beranda</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/services" className="hover:text-brand">Jasa</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-slate-600 truncate">{service.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Left Column: Media & Content */}
          <div className="flex-1 space-y-8">
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
              {/* Gallery Main */}
              <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden relative group">
                <img src={service.thumbnail} alt={service.title} className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4">
                   <span className="bg-brand text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                     Terpopuler
                   </span>
                </div>
                <div className="absolute top-4 right-4 flex gap-2">
                  <button className="p-2.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg text-slate-600 hover:text-red-500 transition-all active:scale-90">
                    <Heart className="h-5 w-5" />
                  </button>
                  <button className="p-2.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg text-slate-600 hover:text-brand transition-all active:scale-90">
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              {/* Thumbnail List */}
              <div className="p-4 flex gap-4 overflow-x-auto border-t border-slate-50">
                {[1, 2, 3, 4].map(i => (
                  <button key={i} className="w-20 aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-brand transition-all shrink-0">
                    <img src={service.thumbnail} alt="thumb" className="w-full h-full object-cover opacity-60 hover:opacity-100" />
                  </button>
                ))}
              </div>
            </div>

            {/* Title & Stats */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 space-y-6">
              <div>
                <Link to={`/services?category=${category?.slug}`} className="text-brand font-bold text-xs uppercase tracking-widest mb-3 block hover:underline">
                  {category?.name}
                </Link>
                <h1 className="text-3xl font-heading font-extrabold text-slate-900 leading-tight">
                  {service.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-6 py-4 border-y border-slate-50">
                <div className="flex items-center gap-2">
                  <div className="flex text-yellow-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={clsx("h-4 w-4", i < 5 ? "fill-current" : "")} />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-900">4.9</span>
                  <span className="text-sm text-slate-400">(120 Ulasan)</span>
                </div>
                <div className="h-6 w-px bg-slate-100"></div>
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-slate-400" />
                  <span className="text-sm font-bold text-slate-900">450+ </span>
                  <span className="text-sm text-slate-400">Terjual</span>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-slate-100">
                <div className="flex gap-8">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={clsx(
                        "pb-4 text-sm font-bold transition-all relative",
                        activeTab === tab.id ? "text-brand" : "text-slate-400 hover:text-slate-600"
                      )}
                    >
                      {tab.label}
                      {activeTab === tab.id && (
                        <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-brand rounded-full"></motion.div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="prose prose-slate max-w-none pt-4">
                <AnimatePresence mode="wait">
                  {activeTab === 'deskripsi' && (
                    <motion.div 
                      key="deskripsi"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4"
                    >
                      <p className="text-slate-600 leading-relaxed">{service.description}</p>
                      <h4 className="font-bold text-slate-900">Apa yang Anda dapatkan:</h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 list-none p-0">
                        {['High Resolution Files', 'Source File (PSD/AI)', 'Commercial Rights', 'Social Media Kit', 'Premium Mockup'].map(item => (
                          <li key={item} className="flex items-center gap-2 text-sm text-slate-600">
                            <ShieldCheck className="h-4 w-4 text-brand" /> {item}
                          </li>
                        ))}
                      </ul>
                      <div className="pt-4 flex flex-wrap gap-2">
                        {service.tags?.map(tag => (
                          <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-semibold">#{tag}</span>
                        ))}
                      </div>
                    </motion.div>
                  )}
                  
                  {activeTab === 'seller' && (
                    <motion.div 
                      key="seller"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col md:flex-row gap-8 items-start"
                    >
                      <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 shadow-lg border-2 border-white">
                        <img src={seller?.avatar} alt={seller?.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 space-y-4">
                        <div>
                           <h3 className="text-xl font-heading font-black text-slate-900">{seller?.name}</h3>
                           <p className="text-sm text-slate-500 mb-2">Desainer Grafis & Branding Specialist</p>
                           <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-400">
                             <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Jakarta, Indonesia</span>
                             <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Bergabung 2021</span>
                           </div>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed italic">"{seller?.bio}"</p>
                        <button className="text-brand font-bold text-sm flex items-center gap-2 hover:underline">
                          Lihat Profil Lengkap <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'ulasan' && (
                    <motion.div 
                      key="ulasan"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      {[1, 2, 3].map(i => (
                        <div key={i} className="p-6 rounded-2xl bg-slate-50 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-brand-light flex items-center justify-center text-brand font-bold">U{i}</div>
                              <div>
                                <p className="text-sm font-bold text-slate-900">User Ke-{i}</p>
                                <div className="flex text-yellow-400 scale-75 -ml-4">
                                  {Array.from({ length: 5 }).map((_, j) => <Star key={j} className="h-4 w-4 fill-current" />)}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-slate-400">2 hari yang lalu</span>
                          </div>
                          <p className="text-sm text-slate-600">Sangat puas dengan hasilnya! Penjual sangat komunikatif dan revisi dikerjakan dengan cepat. Definitif akan pesan lagi nanti.</p>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Column: Checkout Sidebar */}
          <div className="lg:w-96">
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 sticky top-24 space-y-8">
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Harga Paket</p>
                <h2 className="text-4xl font-heading font-black text-brand">
                  Rp {service.price.toLocaleString('id-ID')}
                </h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm py-3 border-y border-slate-50">
                   <div className="flex items-center gap-2 text-slate-600">
                     <Clock className="h-4 w-4 text-brand" /> <span>Estimasi Pengerjaan</span>
                   </div>
                   <span className="font-bold text-slate-900">{service.deliveryTime} Hari</span>
                </div>
                <div className="flex items-center justify-between text-sm py-3 border-b border-slate-50">
                   <div className="flex items-center gap-2 text-slate-600">
                     <RotateCcw className="h-4 w-4 text-brand" /> <span>Jumlah Revisi</span>
                   </div>
                   <span className="font-bold text-slate-900">{service.revision || (service as any).revisions} Kali</span>
                </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => navigate(`/chat/${seller?.id}`)}
                  className="w-full bg-brand hover:bg-brand-dark text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-brand/20 transition-all active:scale-95 flex items-center justify-center gap-2 mb-3"
                >
                  <MessageCircle className="h-5 w-5" /> Chat untuk Memesan
                </button>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center mb-2">Proses Aman JASAQ</p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
                      <div className="w-1.5 h-1.5 bg-brand rounded-full"></div> Chat & Negosiasi dengan Seller
                    </li>
                    <li className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
                      <div className="w-1.5 h-1.5 bg-brand rounded-full"></div> Terima Penawaran & Bayar ke JASAQ
                    </li>
                    <li className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
                      <div className="w-1.5 h-1.5 bg-brand rounded-full"></div> Dana Cair ke Seller Setelah Selesai
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-brand/5 p-4 rounded-2xl border border-brand/10 flex items-start gap-3">
                <ShieldCheck className="h-6 w-6 text-brand shrink-0" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-brand uppercase tracking-tighter">Garansi Keamanan JASAQ</p>
                  <p className="text-[10px] text-brand/70 leading-normal">
                    Pembayaran Anda disimpan aman oleh sistem dan baru diteruskan ke penjual setelah Anda puas dengan hasilnya. 
                  </p>
                </div>
              </div>

              <p className="text-[10px] text-center text-slate-400 font-medium">
                Punya pertanyaan? <Link to="/faq" className="text-brand hover:underline">Baca FAQ kami</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Support components
function ShoppingBag(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
    >
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
  );
}
