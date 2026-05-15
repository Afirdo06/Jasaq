import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, CreditCard, MessageSquare, Clock, ChevronRight, Star } from 'lucide-react';
import { useApp } from '../../App';
import { SERVICES, MOCK_USERS } from '../../lib/mockData';
import ServiceCard from '../../components/ui/ServiceCard';

export default function BuyerDashboard() {
  const { user } = useApp();

  const stats = [
    { label: 'Total Pesanan', value: '12', icon: <ShoppingBag className="h-5 w-5 text-blue-500" />, bg: 'bg-blue-50' },
    { label: 'Pesanan Aktif', value: '3', icon: <Clock className="h-5 w-5 text-amber-500" />, bg: 'bg-amber-50' },
    { label: 'Total Pengeluaran', value: 'Rp 4.5M', icon: <CreditCard className="h-5 w-5 text-emerald-500" />, bg: 'bg-emerald-50' },
  ];

  const localOrders = JSON.parse(localStorage.getItem('jasaq_orders') || '[]');

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <header className="mb-10">
        <h1 className="text-3xl font-heading font-black text-slate-900">Halo, {user?.name}! 👋</h1>
        <p className="text-slate-500">Kelola pesanan dan aktivitas belanjamu di JASAQ.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5"
          >
            <div className={`p-4 ${stat.bg} rounded-2xl`}>{stat.icon}</div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-tighter">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Recent Activity */}
        <div className="lg:col-span-2 space-y-10">
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-heading font-bold text-slate-900">Pesanan Terbaru</h2>
              <button className="text-brand font-bold text-sm flex items-center gap-1 hover:underline">
                Lihat Semua <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Jasa</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {localOrders.length > 0 ? localOrders.map((order: any) => (
                      <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={order.thumbnail} className="w-10 h-10 rounded-lg shrink-0 object-cover" />
                            <span className="font-bold text-slate-900 line-clamp-1">{order.serviceTitle}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-amber-100 text-amber-600 rounded-full text-[10px] font-black uppercase">{order.status}</span>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-slate-900">Rp {order.price.toLocaleString('id-ID')}</td>
                      </tr>
                    )) : [1, 2, 3].map(i => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors opacity-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-slate-100 shrink-0"></div>
                            <span className="font-bold text-slate-900 line-clamp-1">Belum ada pesanan #{i}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-slate-100 text-slate-400 rounded-full text-[10px] font-black uppercase">None</span>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-slate-900">-</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-heading font-bold text-slate-900">Rekomendasi Untukmu</h2>
              <button className="text-brand font-bold text-sm hover:underline">Jelajahi Lebih Banyak</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {SERVICES.slice(0, 2).map(service => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </section>
        </div>

        {/* Right: Sidebar Activity */}
        <div className="space-y-8">
           <div className="bg-brand rounded-3xl p-8 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="font-heading font-bold text-xl mb-4">Mau Jual Jasa Juga?</h3>
                <p className="text-white/80 text-sm mb-6">Ubah keahlianmu menjadi penghasilan tambahan sekarang.</p>
                <Link to="/buyer/become-seller" className="block w-full bg-white text-brand py-3 rounded-xl font-black shadow-lg shadow-black/10 active:scale-95 transition-all text-center">
                  Daftar Jadi Seller
                </Link>
              </div>
              <ShoppingBag className="absolute -bottom-6 -right-6 h-32 w-32 text-white/10 -rotate-12" />
           </div>

           <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 space-y-6">
              <h3 className="font-heading font-bold text-slate-900">Pesan Terakhir</h3>
              <div className="space-y-4">
                {MOCK_USERS.filter(u => u.role === 'seller').slice(0, 2).map(s => (
                  <Link 
                    key={s.id} 
                    to={`/chat/${s.id}`}
                    className="flex gap-3 items-center p-3 rounded-2xl hover:bg-slate-50 cursor-pointer transition-all border border-transparent hover:border-slate-100"
                  >
                    <img src={s.avatar} className="w-10 h-10 rounded-full bg-slate-100" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{s.name}</p>
                      <p className="text-xs text-brand font-bold truncate">Online</p>
                    </div>
                    <span className="w-2 h-2 bg-brand rounded-full"></span>
                  </Link>
                ))}
              </div>
              <button className="w-full py-2 text-brand font-bold text-sm border-t border-slate-50 pt-4 hover:underline">Lihat Semua Pesan</button>
           </div>
        </div>
      </div>
    </div>
  );
}
