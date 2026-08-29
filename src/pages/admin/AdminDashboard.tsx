import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users, LayoutGrid, DollarSign, Activity, ShoppingCart,
  ShieldCheck, FileText, ShieldAlert, BadgeAlert, Landmark
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import AdminSellerVerification from './AdminSellerVerification';
import AdminBuyerVerification from './AdminBuyerVerification';
import AdminServiceModeration from './AdminServiceModeration';
import AdminPayouts from './AdminPayouts';
import AdminCategoryManagement from './AdminCategoryManagement';
import { adminApi, type AdminStats, type UserData, type TransactionData } from '../../api/admin.api';



export default function AdminDashboard() {
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [statsData, setStatsData] = useState<AdminStats | null>(null);
  const [usersList, setUsersList] = useState<UserData[]>([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersLastPage, setUsersLastPage] = useState(1);
  const [transactionsList, setTransactionsList] = useState<TransactionData[]>([]);
  const [transactionsPage, setTransactionsPage] = useState(1);
  const [transactionsLastPage, setTransactionsLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const [aktivitas, setAktivitas] = useState<TransactionData[]>([]);

  const handleToggleUserStatus = async (u: UserData) => {
    const nextStatus = u.status === 'suspended' ? 'active' : 'suspended';
    const label = nextStatus === 'suspended' ? 'menonaktifkan' : 'mengaktifkan kembali';
    if (!window.confirm(`Yakin ingin ${label} akun "${u.name}"?`)) return;

    setUpdatingUserId(u.id);
    try {
      await adminApi.updateUserStatus(u.id, nextStatus);
      setUsersList((prev) => prev.map((x) => (x.id === u.id ? { ...x, status: nextStatus } : x)));
    } catch (err: any) {
      alert(err?.message ?? 'Gagal mengubah status pengguna.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const fetchDashboardStats = () => {
    setLoading(true);
    adminApi.fetchStats()
      .then(data => setStatsData(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));

    // Panel Aktivitas Platform: transaksi terbaru sebagai ringkasan pergerakan sistem.
    adminApi.fetchTransactions(1)
      .then(res => setAktivitas(res.items.slice(0, 6)))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    if (activeTab === 'Dashboard') {
      fetchDashboardStats();
    } else if (activeTab === 'Daftar User') {
      setLoading(true);
      adminApi.fetchUsers(1)
        .then(res => { setUsersList(res.items); setUsersPage(res.currentPage); setUsersLastPage(res.lastPage); })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    } else if (activeTab === 'Histori Transaksi') {
      setLoading(true);
      adminApi.fetchTransactions(1)
        .then(res => { setTransactionsList(res.items); setTransactionsPage(res.currentPage); setTransactionsLastPage(res.lastPage); })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [activeTab]);

  const handleLoadMoreUsers = () => {
    setLoadingMore(true);
    adminApi.fetchUsers(usersPage + 1)
      .then(res => { setUsersList(prev => [...prev, ...res.items]); setUsersPage(res.currentPage); setUsersLastPage(res.lastPage); })
      .catch(err => console.error(err))
      .finally(() => setLoadingMore(false));
  };

  const handleLoadMoreTransactions = () => {
    setLoadingMore(true);
    adminApi.fetchTransactions(transactionsPage + 1)
      .then(res => { setTransactionsList(prev => [...prev, ...res.items]); setTransactionsPage(res.currentPage); setTransactionsLastPage(res.lastPage); })
      .catch(err => console.error(err))
      .finally(() => setLoadingMore(false));
  };

  const sidebarItems = [
    { name: 'Dashboard', icon: <Activity className="h-5 w-5" /> },
    { name: 'Verifikasi Seller', icon: <ShieldCheck className="h-5 w-5" /> },
    { name: 'Verifikasi Buyer', icon: <BadgeAlert className="h-5 w-5" /> },
    { name: 'Moderasi Jasa', icon: <LayoutGrid className="h-5 w-5" /> },
    { name: 'Kategori Jasa', icon: <LayoutGrid className="h-5 w-5" /> },
    { name: 'Daftar User', icon: <Users className="h-5 w-5" /> },
    { name: 'Histori Transaksi', icon: <ShoppingCart className="h-5 w-5" /> },
    { name: 'Pencairan Dana', icon: <Landmark className="h-5 w-5" /> },
  ];


  const stats = [
    { label: 'Total Pengguna', value: statsData?.total_users ?? 0, icon: <Users className="h-5 w-5 text-ink" />, color: 'bg-stone-warm text-ink' },
    { label: 'Total Jasa', value: statsData?.total_services ?? 0, icon: <LayoutGrid className="h-5 w-5 text-ink" />, color: 'bg-stone-warm text-ink' },
    { label: 'Total Transaksi', value: statsData?.total_transactions ?? 0, icon: <ShoppingCart className="h-5 w-5 text-ink" />, color: 'bg-stone-warm text-ink' },
    // Laravel mengirim kolom desimal sebagai string, sehingga perlu Number()
    // agar toLocaleString benar-benar memformat angkanya.
    { label: 'Nilai Transaksi Selesai', value: `Rp ${Number(statsData?.platform_revenue ?? 0).toLocaleString('id-ID')}`, icon: <DollarSign className="h-5 w-5 text-ink" />, color: 'bg-stone-warm text-ink' },
  ];

  return (
    <div className="bg-surface min-h-screen">

      {/* Navigasi mobile. Sidebar disembunyikan di bawah lg, dan sebelumnya
          tidak ada penggantinya sehingga kedelapan menu Admin tidak dapat
          dijangkau sama sekali dari ponsel maupun tablet. */}
      <div className="lg:hidden sticky top-16 z-20 bg-white border-b border-stone-warm">
        <div className="flex gap-2 overflow-x-auto px-4 py-2.5 no-scrollbar">
          {sidebarItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`flex items-center gap-2 px-3.5 min-h-11 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === item.name
                  ? 'bg-ink text-white'
                  : 'bg-surface-2 text-ink-2 border border-stone-warm'
              }`}
            >
              {item.icon} {item.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex">
      <aside className="w-64 bg-white border-r border-stone-warm hidden lg:flex flex-col p-6 sticky top-16 h-[calc(100vh-64px)]">
        <div className="space-y-2">
          {sidebarItems.map((item) => (
            <button key={item.name} onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === item.name ? 'bg-ink text-white shadow-lg shadow-stone-warm/40' : 'text-ink-2 hover:bg-surface'}`}>
              {item.icon} {item.name}
            </button>
          ))}
        </div>
        <div className="mt-auto p-4 bg-surface rounded-2xl border border-stone-warm">
          <p className="text-[11px] font-extrabold text-ink-4 uppercase tracking-wide mb-2">Admin</p>
          <p className="text-xs font-bold text-ink-2 truncate">{user?.name}</p>
          <div className="flex items-center gap-2 text-xs font-bold text-success mt-1">
            <span className="w-2 h-2 bg-success rounded-full animate-pulse" /> Online
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8 overflow-y-auto">
        {activeTab === 'Dashboard' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <header className="mb-10">
              <h1 className="text-3xl font-heading font-extrabold text-ink">Platform Analytics</h1>
              <p className="text-ink-3">Pantau seluruh aktivitas transaksi dan pengguna JASAQ.</p>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              {stats.map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-stone-warm">
                  <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>{stat.icon}</div>
                  <p className="text-xs font-bold text-ink-4 uppercase tracking-wide mb-1">{stat.label}</p>
                  <p className="text-2xl font-extrabold text-ink">{loading ? '...' : stat.value}</p>
                </div>
              ))}
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-warm">
              <div className="flex items-baseline justify-between mb-6">
                <h3 className="font-heading font-bold text-ink">Aktivitas Platform</h3>
                <span className="text-xs text-ink-4">Transaksi terbaru</span>
              </div>

              {loading ? (
                <div className="h-48 flex items-center justify-center text-ink-4 text-sm">Memuat aktivitas...</div>
              ) : aktivitas.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-ink-4 text-sm">
                  Belum ada transaksi pada platform.
                </div>
              ) : (
                <div className="divide-y divide-stone-warm">
                  {aktivitas.map((t) => {
                    const gaya =
                      t.status === 'completed' ? 'bg-success/10 text-success'
                      : t.status === 'paid' ? 'bg-brand/10 text-brand'
                      : t.status === 'cancelled' ? 'bg-danger/10 text-danger'
                      : 'bg-stone-warm text-ink-3';
                    return (
                      <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink truncate">
                            {t.service?.title ?? 'Jasa tidak diketahui'}
                          </p>
                          <p className="text-xs text-ink-3 truncate">
                            {t.buyer?.name ?? '-'} &rarr; {t.seller?.name ?? '-'}
                            <span className="text-ink-4"> &middot; {t.order_code}</span>
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-ink tabular-nums">
                            Rp {Number(t.total_price).toLocaleString('id-ID')}
                          </p>
                          <span className={`inline-block mt-1 px-2 py-0.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider ${gaya}`}>
                            {t.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'Verifikasi Seller' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <header className="mb-6">
              <h1 className="text-3xl font-heading font-extrabold text-ink mb-1">Verifikasi Seller️</h1>
              <p className="text-ink-3">Tinjau dokumen calon seller sebelum disetujui.</p>
            </header>
            <AdminSellerVerification />
          </motion.div>
        )}

        {activeTab === 'Verifikasi Buyer' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <header className="mb-6">
              <h1 className="text-3xl font-heading font-extrabold text-ink mb-1">Verifikasi Buyer</h1>
              <p className="text-ink-3">Tinjau dokumen identitas buyer untuk lencana Buyer Terverifikasi (opsional, tidak memblokir checkout).</p>
            </header>
            <AdminBuyerVerification />
          </motion.div>
        )}

        {activeTab === 'Moderasi Jasa' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <header className="mb-6">
              <h1 className="text-3xl font-heading font-extrabold text-ink mb-1">Moderasi Jasa</h1>
              <p className="text-ink-3">Tinjau dan setujui jasa sebelum tampil di marketplace.</p>
            </header>
            <AdminServiceModeration />
          </motion.div>
        )}

        {activeTab === 'Kategori Jasa' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <header className="mb-6">
              <h1 className="text-3xl font-heading font-extrabold text-ink mb-1">Kategori Jasa️</h1>
              <p className="text-ink-3">Kelola kategori jasa dari dashboard admin.</p>
            </header>
            <AdminCategoryManagement />
          </motion.div>
        )}

        {activeTab === 'Daftar User' && (

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <header className="mb-6">
              <h1 className="text-3xl font-heading font-extrabold text-ink mb-1">Daftar Pengguna</h1>
              <p className="text-ink-3">Manajemen semua pengguna yang terdaftar di platform JASAQ.</p>
            </header>
            {loading ? (
              <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" /></div>
            ) : usersList.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-warm py-16 text-center text-ink-4 font-medium">Tidak ada pengguna terdaftar.</div>
            ) : (
              <div className="bg-white rounded-3xl shadow-sm border border-stone-warm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-surface text-[11px] font-extrabold text-ink-4 uppercase tracking-wide border-b border-stone-warm">
                    <tr>
                      <th className="px-6 py-4">Nama / Username</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Total Jasa (Seller)</th>
                      <th className="px-6 py-4">Tanggal Bergabung</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface text-sm">
                    {usersList.map((u) => (
                      <tr key={u.id} className="hover:bg-surface/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-ink">{u.name}</p>
                          <p className="text-xs font-mono text-ink-4">@{u.username || 'n/a'}</p>
                        </td>
                        <td className="px-6 py-4 text-ink-2">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded-lg text-[11px] font-extrabold uppercase bg-stone-warm text-ink border border-stone-warm">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-ink-2">{u.services_count ?? 0} Jasa</td>
                        <td className="px-6 py-4 text-xs text-ink-4">
                          {new Date(u.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-lg text-[11px] font-extrabold uppercase border ${
                            u.status === 'suspended'
                              ? 'bg-red-50 text-red-600 border-red-100'
                              : 'bg-success/10 text-success border-success/15'
                          }`}>
                            {u.status === 'suspended' ? 'Nonaktif' : 'Aktif'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {u.role !== 'admin' && (
                            <button
                              type="button"
                              disabled={updatingUserId === u.id}
                              onClick={() => handleToggleUserStatus(u)}
                              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all disabled:opacity-50 ${
                                u.status === 'suspended'
                                  ? 'bg-success hover:brightness-90 text-white'
                                  : 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-100'
                              }`}
                            >
                              {u.status === 'suspended' ? 'Aktifkan' : 'Nonaktifkan'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {usersPage < usersLastPage && (
              <div className="flex justify-center">
                <button
                  onClick={handleLoadMoreUsers}
                  disabled={loadingMore}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold border border-stone-warm text-ink-2 hover:bg-surface disabled:opacity-50 transition-colors"
                >
                  {loadingMore ? 'Memuat...' : 'Muat Lebih Banyak'}
                </button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'Histori Transaksi' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <header className="mb-6">
              <h1 className="text-3xl font-heading font-extrabold text-ink mb-1">Histori Transaksi</h1>
              <p className="text-ink-3">Daftar semua transaksi escrow/order di platform JASAQ.</p>
            </header>
            {loading ? (
              <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" /></div>
            ) : transactionsList.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-warm py-16 text-center text-ink-4 font-medium">Tidak ada transaksi ditemukan.</div>
            ) : (
              <div className="bg-white rounded-3xl shadow-sm border border-stone-warm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-surface text-[11px] font-extrabold text-ink-4 uppercase tracking-wide border-b border-stone-warm">
                    <tr>
                      <th className="px-6 py-4">Order Code</th>
                      <th className="px-6 py-4">Jasa</th>
                      <th className="px-6 py-4">Buyer / Seller</th>
                      <th className="px-6 py-4">Total</th>
                      <th className="px-6 py-4">Status Order</th>
                      <th className="px-6 py-4">Status Pembayaran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface text-sm">
                    {transactionsList.map((tx) => (
                      <tr key={tx.id} className="hover:bg-surface/50 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-ink">{tx.order_code}</td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-ink truncate max-w-[200px]">{tx.service?.title || 'n/a'}</p>
                          <p className="text-xs text-ink-4">Rp {(tx.service?.price ?? 0).toLocaleString('id-ID')}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-xs space-y-0.5">
                            <p><span className="text-ink-4">B:</span> <span className="font-bold text-ink-2">{tx.buyer?.name}</span></p>
                            <p><span className="text-ink-4">S:</span> <span className="font-bold text-ink-2">{tx.seller?.name}</span></p>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-extrabold text-ink">Rp {tx.total_price.toLocaleString('id-ID')}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded text-[11px] font-extrabold uppercase bg-stone-warm text-ink border border-stone-warm">
                            {tx.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded text-[11px] font-extrabold uppercase bg-stone-warm text-ink border border-stone-warm">
                            {tx.payment_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {transactionsPage < transactionsLastPage && (
              <div className="flex justify-center">
                <button
                  onClick={handleLoadMoreTransactions}
                  disabled={loadingMore}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold border border-stone-warm text-ink-2 hover:bg-surface disabled:opacity-50 transition-colors"
                >
                  {loadingMore ? 'Memuat...' : 'Muat Lebih Banyak'}
                </button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'Pencairan Dana' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <header className="mb-6">
              <h1 className="text-3xl font-heading font-extrabold text-ink mb-1">Pencairan Dana Jasa</h1>
              <p className="text-ink-3">
                Tinjau order selesai yang dananya harus ditransfer secara manual ke rekening Seller terdaftar.
              </p>
            </header>
            <AdminPayouts />
          </motion.div>
        )}

      </main>
      </div>
    </div>
  );
}
