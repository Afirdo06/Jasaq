import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, LayoutGrid, DollarSign, Activity, ShoppingCart, 
  UserPlus, FileText, Settings, ShieldAlert, Check, X,
  Eye, Download, ExternalLink, ShieldCheck, AlertCircle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { MOCK_APPLICATIONS, MOCK_USERS, SERVICES } from '../../lib/mockData';
import { useApp } from '../../App';
import { clsx } from 'clsx';
import { Service } from '../../types';

const transactionData = [
  { name: '01 May', total: 400 },
  { name: '05 May', total: 300 },
  { name: '10 May', total: 600 },
  { name: '15 May', total: 800 },
  { name: '20 May', total: 500 },
  { name: '25 May', total: 900 },
  { name: '30 May', total: 1100 },
];

export default function AdminDashboard() {
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // Consolidate applications
  const localApps = JSON.parse(localStorage.getItem('jasaq_seller_applications') || '[]');
  const allApplications = [...localApps, ...MOCK_APPLICATIONS];

  const localServices = JSON.parse(localStorage.getItem('jasaq_local_services') || '[]');
  const pendingLocalServices = localServices.filter((s: any) => s.status === 'pending');

  const handleApproveService = (serviceId: string) => {
    const updatedServices = localServices.map((s: any) => 
      s.id === serviceId ? { ...s, status: 'active' } : s
    );
    localStorage.setItem('jasaq_local_services', JSON.stringify(updatedServices));
    
    // Add notification for the seller
    const approvedService = localServices.find((s: any) => s.id === serviceId);
    if (approvedService) {
      const notifications = JSON.parse(localStorage.getItem('jasaq_notifications') || '[]');
      const newNotif = {
        id: `NTF-${Date.now()}`,
        userId: approvedService.sellerId,
        title: 'Postingan Disetujui! 🚀',
        message: `Jasa "${approvedService.title}" Anda telah disetujui dan sekarang aktif.`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('jasaq_notifications', JSON.stringify([newNotif, ...notifications]));
    }

    alert('Jasa telah disetujui dan sekarang AKTIF!');
    setSelectedService(null);
  };

  const stats = [
    { label: 'Total Pengguna', value: '1,240', icon: <Users className="h-5 w-5" />, color: 'bg-blue-500' },
    { label: 'Total Jasa', value: '458', icon: <LayoutGrid className="h-5 w-5" />, color: 'bg-emerald-500' },
    { label: 'Transaksi Hari Ini', value: '82', icon: <ShoppingCart className="h-5 w-5" />, color: 'bg-amber-500' },
    { label: 'Pendapatan Platform', value: 'Rp 1.2M', icon: <DollarSign className="h-5 w-5" />, color: 'bg-indigo-500' },
  ];

  const sidebarItems = [
    { name: 'Dashboard', icon: <Activity className="h-5 w-5" /> },
    { name: 'Acc Seller', icon: <ShieldCheck className="h-5 w-5" />, badge: allApplications.length },
    { name: 'Acc Postingan', icon: <LayoutGrid className="h-5 w-5" />, badge: 3 },
    { name: 'Kelola User', icon: <Users className="h-5 w-5" /> },
    { name: 'Monitor Transaksi', icon: <DollarSign className="h-5 w-5" /> },
    { name: 'Kategori', icon: <FileText className="h-5 w-5" /> },
    { name: 'Keamanan', icon: <ShieldAlert className="h-5 w-5" /> },
    { name: 'Pengaturan', icon: <Settings className="h-5 w-5" /> },
  ];

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Sidebar Admin */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col p-6 sticky top-16 h-[calc(100vh-64px)]">
        <div className="space-y-2">
          {sidebarItems.map((item, i) => (
            <button 
              key={i} 
              onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === item.name ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <div className="flex items-center gap-3">
                {item.icon} {item.name}
              </div>
              {item.badge && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === item.name ? 'bg-white text-brand' : 'bg-brand text-white'}`}>
                    {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="mt-auto p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Sistem Status</p>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Online
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'Dashboard' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <header className="mb-10 flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-heading font-black text-slate-900">Platform Analytics 📈</h1>
                <p className="text-slate-500">Pantau seluruh aktivitas transaksi dan pengguna JASAQ.</p>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold shadow-sm hover:shadow-md transition-all">Laporan CSV</button>
                <button className="px-4 py-2 bg-brand text-white rounded-lg text-sm font-bold shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all">Tambah Admin</button>
              </div>
            </header>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
               {stats.map((stat, i) => (
                 <motion.div 
                   key={i}
                   initial={{ opacity: 0, scale: 0.95 }}
                   animate={{ opacity: 1, scale: 1 }}
                   transition={{ delay: i * 0.1 }}
                   className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
                 >
                   <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center text-white mb-4`}>
                     {stat.icon}
                   </div>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                   <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                 </motion.div>
               ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
               <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                 <h3 className="font-heading font-bold text-slate-900 mb-8">Pertumbuhan Transaksi (30 Hari)</h3>
                 <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={transactionData}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                         <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                         <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                         <Tooltip />
                         <Area type="monotone" dataKey="total" stroke="#6366f1" fill="#6366f120" strokeWidth={3} />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
               </div>

               <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                 <h3 className="font-heading font-bold text-slate-900 mb-8">Peminat Kategori Jasa</h3>
                 <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={[
                         { name: 'Desain', val: 400 },
                         { name: 'Web', val: 300 },
                         { name: 'Video', val: 200 },
                         { name: 'Ketik', val: 278 },
                         { name: 'Foto', val: 189 },
                       ]}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                         <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                         <Tooltip />
                         <Bar dataKey="val" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
               </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'Acc Seller' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-heading font-black text-slate-900 mb-2">Persetujuan Seller (Acc) 🛡️</h1>
                    <p className="text-slate-500 font-medium">Verifikasi dokumen calon seller untuk menjaga kualitas ekosistem JASAQ.</p>
                </header>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4">Calon Seller</th>
                                    <th className="px-6 py-4">Keahlian</th>
                                    <th className="px-6 py-4">ID Number (NIK)</th>
                                    <th className="px-6 py-4">Tanggal Daftar</th>
                                    <th className="px-6 py-4">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {allApplications.map((app) => (
                                    <tr key={app.id} className="text-sm hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img src={app.user?.avatar || app.avatar} alt="" className="w-10 h-10 rounded-full border-2 border-brand/10" />
                                                <div>
                                                    <p className="font-black text-slate-900">{app.displayName || app.name}</p>
                                                    <p className="text-xs text-slate-400">{app.user?.name || app.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-600">{app.expertise}</td>
                                        <td className="px-6 py-4 font-mono text-xs text-slate-500">{app.idNumber}</td>
                                        <td className="px-6 py-4 text-slate-400 text-xs">
                                            {app.createdAt ? new Date(app.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : app.date}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button 
                                                onClick={() => setSelectedApp(app)}
                                                className="p-2 bg-brand-light text-brand rounded-xl hover:bg-brand hover:text-white transition-all shadow-sm"
                                            >
                                                <Eye className="h-5 w-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        )}

        {activeTab === 'Acc Postingan' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-heading font-black text-slate-900 mb-2">Moderasi Jasa (Acc Postingan) 🛡️</h1>
                    <p className="text-slate-500 font-medium">Tinjau jasa yang baru dibuat oleh seller sebelum ditayangkan di marketplace.</p>
                </header>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4">Nama Jasa</th>
                                    <th className="px-6 py-4">Seller</th>
                                    <th className="px-6 py-4">Harga</th>
                                    <th className="px-6 py-4">Tanggal Post</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {pendingLocalServices.length > 0 ? pendingLocalServices.map((s: any) => (
                                    <tr key={s.id} className="text-sm hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img src={s.thumbnail} alt="" className="w-12 h-8 rounded-lg object-cover" />
                                                <span className="font-bold text-slate-900 truncate max-w-[200px]">{s.title}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-600">{s.sellerName || 'Seller'}</td>
                                        <td className="px-6 py-4 font-black">Rp {s.price.toLocaleString('id-ID')}</td>
                                        <td className="px-6 py-4 text-slate-400 text-xs">{new Date(s.createdAt).toLocaleDateString('id-ID')}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-amber-100 text-amber-600 rounded text-[10px] font-black uppercase">Pending</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button 
                                                onClick={() => setSelectedService(s)}
                                                className="p-2 bg-brand-light text-brand rounded-xl hover:bg-brand hover:text-white transition-all shadow-sm"
                                            >
                                                <Eye className="h-5 w-5" />
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium italic">
                                            Tidak ada postingan jasa baru yang menunggu peninjauan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        )}

        {activeTab === 'Kelola User' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-heading font-black text-slate-900 mb-2">Manajemen Pengguna 👥</h1>
                    <p className="text-slate-500 font-medium">Kelola hak akses dan status seluruh pengguna platform.</p>
                </header>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Join Date</th>
                                    <th className="px-6 py-4">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {MOCK_USERS.map((u) => (
                                    <tr key={u.id} className="text-sm hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img src={u.avatar} alt="" className="w-8 h-8 rounded-full" />
                                                <span className="font-bold text-slate-900">{u.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">{u.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                "px-2 py-1 rounded-lg text-[10px] font-bold uppercase",
                                                u.role === 'admin' ? "bg-red-100 text-red-600" : 
                                                u.role === 'seller' ? "bg-brand-light text-brand" : "bg-emerald-100 text-emerald-600"
                                            )}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> Aktif
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-slate-400">May 2024</td>
                                        <td className="px-6 py-4">
                                            <button className="text-slate-400 hover:text-brand font-bold text-xs">Edit</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        )}

        {activeTab === 'Monitor Transaksi' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <header className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-heading font-black text-slate-900 mb-2">Monitor Transaksi & Escrow 💰</h1>
                        <p className="text-slate-500 font-medium">Monitoring aliran dana dari Buyer ke JASAQ dan ke Seller.</p>
                    </div>
                    <div className="p-4 bg-brand/5 rounded-2xl border border-brand/10">
                        <p className="text-[10px] font-black text-brand uppercase tracking-widest mb-1">Total Dana Mengendap</p>
                        <p className="text-xl font-black text-slate-900">Rp 12.450.000</p>
                    </div>
                </header>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4">Project / Transaction</th>
                                    <th className="px-6 py-4">Buyer</th>
                                    <th className="px-6 py-4">Seller</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Escrow Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {[
                                    { title: 'Desain Logo Minimalis', buyer: 'Asep', seller: 'Budi Design', amount: '250.000', status: 'Process', escrow: 'Held' },
                                    { title: 'Web Landing Page', buyer: 'Siska', seller: 'CodeArt', amount: '1.500.000', status: 'Completed', escrow: 'Released' },
                                    { title: 'Edit Video TikTok', buyer: 'Randi', seller: 'VFX Masters', amount: '150.000', status: 'Revision', escrow: 'Held' },
                                ].map((t, i) => (
                                    <tr key={i} className="text-sm">
                                        <td className="px-6 py-4 font-bold text-slate-900">{t.title}</td>
                                        <td className="px-6 py-4 text-slate-600">{t.buyer}</td>
                                        <td className="px-6 py-4 text-slate-600">{t.seller}</td>
                                        <td className="px-6 py-4 font-black">Rp {t.amount}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-black uppercase">{t.status}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                "px-2 py-1 rounded text-[10px] font-black uppercase",
                                                t.escrow === 'Held' ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"
                                            )}>
                                                {t.escrow === 'Held' ? 'Dana Ditahan' : 'Dana Dicairkan'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        )}

        {/* Application Modal Detail */}
        <AnimatePresence>
            {selectedApp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <motion.div 
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
                    >
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-brand-light text-brand rounded-2xl flex items-center justify-center shadow-inner">
                                    <ShieldCheck className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-heading font-black text-slate-900">Detail Verifikasi Seller</h3>
                                    <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">ID: {selectedApp.id}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedApp(null)} className="p-3 bg-slate-50 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 lg:p-12">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 block">Informasi Bio</label>
                                        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-slate-600 text-sm leading-relaxed font-medium">
                                            {selectedApp.bio}
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                                            <Download className="h-4 w-4 text-brand" /> Dokumen Pendukung
                                        </h4>
                                        <div className="space-y-4">
                                            {[
                                                { label: 'KTP (ID Card)', url: selectedApp.ktpPhoto },
                                                { label: 'NPWP (Tax ID)', url: selectedApp.npwpPhoto },
                                                { label: 'Selfie with KTP', url: selectedApp.selfiePhoto },
                                            ].map((doc, idx) => (
                                                <div key={idx} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl hover:border-brand/40 transition-all group">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-brand transition-colors">
                                                            <FileText className="h-5 w-5" />
                                                        </div>
                                                        <span className="text-sm font-bold text-slate-700">{doc.label}</span>
                                                    </div>
                                                    <a href={doc.url} target="_blank" rel="noreferrer" className="text-[10px] font-black text-brand uppercase tracking-widest flex items-center gap-1 hover:underline">
                                                        <Eye className="h-4 w-4" /> View Image
                                                    </a>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <div className="aspect-square bg-slate-100 rounded-[2rem] overflow-hidden border-4 border-white shadow-xl relative group">
                                        <img src={selectedApp.selfiePhoto} alt="Selfie" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <p className="text-white font-black uppercase text-xs tracking-widest">Foto Verifikasi</p>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-brand/5 p-6 rounded-3xl border border-brand/10">
                                        <h4 className="text-xs font-black text-brand mb-3 uppercase tracking-widest flex items-center gap-2">
                                            <ShieldAlert className="h-4 w-4" /> Kesimpulan Admin
                                        </h4>
                                        <p className="text-xs text-brand/70 leading-relaxed font-bold">
                                            Pastikan foto selfie cocok dengan foto di KTP dan nomor NIK valid. Periksa dokumen NPWP untuk verifikasi perpajakan seller.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex gap-4">
                            <button 
                                onClick={() => setSelectedApp(null)}
                                className="flex-1 py-4 bg-white border border-slate-200 text-red-500 rounded-2xl font-black text-lg hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                            >
                                <X className="h-6 w-6" /> Tolak Pendaftaran
                            </button>
                            <button 
                                onClick={() => {
                                    // Hacky way to update "user" role for demo
                                    const mockUserToUpdate = { ...selectedApp.user, role: 'seller' };
                                    if (selectedApp.userId === user?.id) {
                                      localStorage.setItem('jasaq_user', JSON.stringify({ ...user, role: 'seller' }));
                                    }
                                    alert('Seller setuju! Role berhasil diperbarui.');
                                    setSelectedApp(null);
                                    window.location.reload();
                                }}
                                className="flex-1 py-4 bg-brand text-white rounded-2xl font-black text-lg shadow-xl shadow-brand/20 hover:bg-brand-dark transition-all flex items-center justify-center gap-2"
                            >
                                <Check className="h-6 w-6" /> Setujui Jadi Seller
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
        {/* Service Moderation Modal */}
        <AnimatePresence>
            {selectedService && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <motion.div 
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
                    >
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center shadow-inner">
                                    <LayoutGrid className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-heading font-black text-slate-900">Review Jasa Baru</h3>
                                    <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">ID: {selectedService.id}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedService(null)} className="p-3 bg-slate-50 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 lg:p-12">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div className="aspect-[16/10] bg-slate-100 rounded-3xl overflow-hidden border border-slate-100 shadow-lg">
                                        <img src={selectedService.thumbnail} alt="" className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <h4 className="text-2xl font-heading font-black text-slate-900 mb-4">{selectedService.title}</h4>
                                        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                                            {selectedService.description}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Harga</p>
                                            <p className="text-xl font-black text-slate-900">Rp {selectedService.price.toLocaleString('id-ID')}</p>
                                        </div>
                                        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Waktu Kerja</p>
                                            <p className="text-xl font-black text-slate-900">{selectedService.deliveryTime} Hari</p>
                                        </div>
                                    </div>

                                    <div className="bg-brand/5 p-6 rounded-3xl border border-brand/10">
                                        <h4 className="text-xs font-black text-brand mb-3 uppercase tracking-widest flex items-center gap-2">
                                            <ShieldAlert className="h-4 w-4" /> Kebijakan Konten
                                        </h4>
                                        <ul className="space-y-2 text-[11px] text-brand/70 font-bold leading-relaxed">
                                            <li className="flex items-start gap-2">• Tidak mengandung unsur judi/promosi judi.</li>
                                            <li className="flex items-start gap-2">• Tidak melanggar hak cipta (plagiarisme).</li>
                                            <li className="flex items-start gap-2">• Tidak mengandung unsur SARA/Pornografi.</li>
                                            <li className="flex items-start gap-2">• Penjelasan jasa logis dan tidak menipu.</li>
                                        </ul>
                                    </div>

                                    <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100">
                                        <p className="text-xs font-bold text-amber-600 leading-relaxed">
                                            <AlertCircle className="h-4 w-4 inline mr-1" /> Jasa ini terdeteksi menggunakan kata-kata promosi yang mungkin berlebihan. Harap perhatikan kembali deskripsi sebelum menyetujui.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex gap-4">
                            <button 
                                onClick={() => setSelectedService(null)}
                                className="flex-1 py-4 bg-white border border-slate-200 text-red-500 rounded-2xl font-black text-lg hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                            >
                                <X className="h-6 w-6" /> Tolak Jasa
                            </button>
                            <button 
                                onClick={() => {
                                    if (selectedService) handleApproveService(selectedService.id);
                                }}
                                className="flex-1 py-4 bg-brand text-white rounded-2xl font-black text-lg shadow-xl shadow-brand/20 hover:bg-brand-dark transition-all flex items-center justify-center gap-2"
                            >
                                <Check className="h-6 w-6" /> Setujui & Tayangkan
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
      </main>
    </div>
  );
}
