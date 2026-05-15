import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { LayoutDashboard, Wallet, ShoppingCart, Star, TrendingUp, ChevronRight, MoreVertical } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useApp } from '../../App';
import { MOCK_USERS } from '../../lib/mockData';

const data = [
  { name: 'Sen', income: 400000 },
  { name: 'Sel', income: 300000 },
  { name: 'Rab', income: 200000 },
  { name: 'Kam', income: 278000 },
  { name: 'Jum', income: 189000 },
  { name: 'Sab', income: 239000 },
  { name: 'Min', income: 349000 },
];

export default function SellerDashboard() {
  const { user } = useApp();

  const stats = [
    { label: 'Penghasilan', value: 'Rp 8.5M', icon: <Wallet className="h-5 w-5 text-emerald-500" />, bg: 'bg-emerald-50' },
    { label: 'Pesanan Baru', value: '5', icon: <ShoppingCart className="h-5 w-5 text-blue-500" />, bg: 'bg-blue-50' },
    { label: 'Pesanan Aktif', value: '12', icon: <TrendingUp className="h-5 w-5 text-indigo-500" />, bg: 'bg-indigo-50' },
    { label: 'Rating', value: '4.9', icon: <Star className="h-5 w-5 text-amber-500" />, bg: 'bg-amber-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-heading font-black text-slate-900">Selamat datang, {user?.name}! 🎉</h1>
          <p className="text-slate-500">Berikut ikhtisar performa penjualan jasamu minggu ini.</p>
        </div>
        <Link to="/seller/services/create" className="btn-primary flex items-center gap-2">
          Tambahkan Jasa Baru
        </Link>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <Link 
            key={i} 
            to={stat.label === 'Penghasilan' ? '/seller/wallet' : '#'}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 block transition-all hover:shadow-md active:scale-95"
          >
            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-4 transition-transform hover:scale-110`}>
              {stat.icon}
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-slate-900">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Income Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
           <div className="flex items-center justify-between mb-8">
             <h3 className="font-heading font-bold text-slate-900">Performa Pendapatan (7 Hari Terakhir)</h3>
             <select className="bg-slate-50 border-none rounded-lg text-xs font-bold text-slate-500 px-3 py-1.5 focus:ring-1 focus:ring-brand">
               <option>Mingguan</option>
               <option>Bulanan</option>
             </select>
           </div>
           <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1DBF73" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#1DBF73" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                    itemStyle={{ color: '#1DBF73' }}
                  />
                  <Area type="monotone" dataKey="income" stroke="#1DBF73" strokeWidth={4} fillOpacity={1} fill="url(#colorIncome)" />
                </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-slate-900">Pesanan Masuk</h3>
            <button className="text-brand text-xs font-bold hover:underline">Lihat Semua</button>
          </div>
          
          <div className="space-y-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-brand-light flex items-center justify-center text-brand font-bold text-xs shrink-0 group-hover:bg-brand group-hover:text-white transition-all">
                  #{i}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">Buyer #{i}</p>
                  <p className="text-xs text-slate-500">Logo Design Package</p>
                </div>
                <button className="p-2 text-slate-300 hover:text-slate-600">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 space-y-8">
            <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-slate-900">Pesan Baru</h3>
                <button className="text-brand text-xs font-bold hover:underline">Lihat Semua</button>
            </div>
            <div className="space-y-4">
                {MOCK_USERS.filter(u => u.role === 'buyer').slice(0, 3).map(b => (
                    <Link 
                        key={b.id} 
                        to={`/chat/${b.id}`}
                        className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
                    >
                        <img src={b.avatar} className="w-10 h-10 rounded-full bg-slate-100" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{b.name}</p>
                            <p className="text-xs text-slate-500 truncate">Apakah bisa dinegosiasi?</p>
                        </div>
                        <span className="w-2 h-2 bg-brand rounded-full"></span>
                    </Link>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}
