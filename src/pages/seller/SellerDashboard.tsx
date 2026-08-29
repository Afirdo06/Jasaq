import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  LayoutGrid,
  ShoppingCart,
  MessageSquare,
  Landmark,
  FileText,
  DollarSign,
  Star,
  Clock,
} from 'lucide-react';
import { useApp } from '../../App';
import { sellerDashboardService } from '../../services/sellerDashboard.service';
import type { SellerDashboardResponse } from '../../api/sellerDashboard.api';
import SellerOrders from './SellerOrders';
import SellerPayouts from './SellerPayouts';
import SellerBankAccounts from './SellerBankAccounts';
import SellerServices from './SellerServices';
import { Link } from 'react-router-dom';

import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function SellerDashboard() {
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Kelola Jasa' | 'Pesanan' | 'Chat' | 'Data Rekening' | 'Riwayat Pencairan'>('Dashboard');
  const [data, setData] = useState<SellerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    sellerDashboardService
      .fetchDashboard()
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const sidebarItems = useMemo(
    () => [
      { name: 'Dashboard', icon: <Activity className="h-5 w-5" /> },
      { name: 'Kelola Jasa', icon: <LayoutGrid className="h-5 w-5" /> },
      { name: 'Pesanan', icon: <ShoppingCart className="h-5 w-5" /> },



      { name: 'Chat', icon: <MessageSquare className="h-5 w-5" />, to: '/seller/messages/0' },
      { name: 'Data Rekening', icon: <Landmark className="h-5 w-5" /> },
      { name: 'Riwayat Pencairan', icon: <FileText className="h-5 w-5" /> },
    ],
    []
  );

  const stats = data?.stats;
  const ordersChart = data?.charts?.orders_per_month;
  const incomeChart = data?.charts?.income_per_month;

  return (
    <div className="bg-surface min-h-screen">

      {/* Navigasi mobile. Sidebar disembunyikan di bawah lg, dan sebelumnya
          tidak ada penggantinya sama sekali sehingga seluruh menu Seller
          (Kelola Jasa, Pesanan, Chat, Data Rekening, Riwayat Pencairan)
          tidak dapat dijangkau dari ponsel maupun tablet. */}
      <div className="lg:hidden sticky top-16 z-20 bg-white border-b border-stone-warm">
        <div className="flex gap-2 overflow-x-auto px-4 py-2.5 no-scrollbar">
          {sidebarItems.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                if (item.to) window.location.href = item.to;
                else setActiveTab(item.name as any);
              }}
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
            <button
              key={item.name}
              onClick={() => {
                if (item.to) {
                  // for external pages (create service)
                  window.location.href = item.to;
                } else {
                  setActiveTab(item.name as any);
                }
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === item.name ? 'bg-ink text-white shadow-lg shadow-stone-warm/40' : 'text-ink-2 hover:bg-surface'
              }`}
            >
              {item.icon} {item.name}
            </button>
          ))}
        </div>

        <div className="mt-auto p-4 bg-surface rounded-2xl border border-stone-warm">
          <p className="text-[11px] font-extrabold text-ink-4 uppercase tracking-wide mb-2">Seller</p>
          <p className="text-xs font-bold text-ink-2 truncate">{user?.name}</p>
          <div className="flex items-center gap-2 text-xs font-bold text-success mt-1">
            <span className="w-2 h-2 bg-success rounded-full animate-pulse" /> Online
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8 overflow-y-auto">
        {activeTab === 'Dashboard' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <header className="mb-8">
              <h1 className="text-3xl font-heading font-extrabold text-ink">Seller Dashboard</h1>
              <p className="text-ink-3">Pantau performa jasa, pendapatan, rating, dan aktivitas terbaru.</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-warm">
                <div className="w-10 h-10 bg-stone-warm rounded-xl flex items-center justify-center mb-4">
                  <LayoutGrid className="h-5 w-5 text-ink" />
                </div>
                <p className="text-xs font-bold text-ink-4 uppercase tracking-wide mb-1">Total Jasa</p>
                <p className="text-2xl font-extrabold text-ink">{loading ? '...' : stats?.total_services ?? 0}</p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-warm">
                <div className="w-10 h-10 bg-stone-warm rounded-xl flex items-center justify-center mb-4">
                  <ShoppingCart className="h-5 w-5 text-ink" />
                </div>
                <p className="text-xs font-bold text-ink-4 uppercase tracking-wide mb-1">Pesanan Aktif</p>
                <p className="text-2xl font-extrabold text-ink">{loading ? '...' : stats?.active_orders ?? 0}</p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-warm">
                <div className="w-10 h-10 bg-stone-warm rounded-xl flex items-center justify-center mb-4">
                  <Activity className="h-5 w-5 text-ink" />
                </div>
                <p className="text-xs font-bold text-ink-4 uppercase tracking-wide mb-1">Pesanan Selesai</p>
                <p className="text-2xl font-extrabold text-ink">{loading ? '...' : stats?.finished_orders ?? 0}</p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-warm">
                <div className="w-10 h-10 bg-stone-warm rounded-xl flex items-center justify-center mb-4">
                  <DollarSign className="h-5 w-5 text-ink" />
                </div>
                <p className="text-xs font-bold text-ink-4 uppercase tracking-wide mb-1">Pendapatan</p>
                <p className="text-2xl font-extrabold text-ink">
                  {loading ? '...' : `Rp ${(stats?.income_total ?? 0).toLocaleString('id-ID')}`}
                </p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-warm">
                <div className="w-10 h-10 bg-stone-warm rounded-xl flex items-center justify-center mb-4">
                  <Star className="h-5 w-5 text-ink" />
                </div>
                <p className="text-xs font-bold text-ink-4 uppercase tracking-wide mb-1">Rating</p>
                <p className="text-2xl font-extrabold text-ink">{loading ? '...' : stats?.avg_rating ?? 0}</p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-warm">
                <div className="w-10 h-10 bg-stone-warm rounded-xl flex items-center justify-center mb-4">
                  <Clock className="h-5 w-5 text-ink" />
                </div>
                <p className="text-xs font-bold text-ink-4 uppercase tracking-wide mb-1">Jumlah Ulasan</p>
                <p className="text-2xl font-extrabold text-ink">{loading ? '...' : stats?.total_reviews ?? 0}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-warm">
                <h3 className="font-heading font-bold text-ink mb-5">Grafik Pesanan per Bulan</h3>
                {loading || !ordersChart ? (
                  <div className="h-56 flex items-center justify-center text-ink-4">...</div>
                ) : (
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ordersChart.labels.map((l, idx) => ({ label: l, value: ordersChart.values[idx] ?? 0 }))}>
                        <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#111827" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-warm">
                <h3 className="font-heading font-bold text-ink mb-5">Grafik Pendapatan per Bulan</h3>
                {loading || !incomeChart ? (
                  <div className="h-56 flex items-center justify-center text-ink-4">...</div>
                ) : (
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={incomeChart.labels.map((l, idx) => ({ label: l, value: incomeChart.values[idx] ?? 0 }))}>
                        <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip formatter={(v) => `Rp ${(Number(v) || 0).toLocaleString('id-ID')}`} />
                        <Line type="monotone" dataKey="value" stroke="#16a34a" strokeWidth={3} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-warm">
              <div className="flex items-center justify-between gap-4 mb-5">
                <h3 className="font-heading font-bold text-ink">Informasi Terkini</h3>
                <Link to="/seller/messages" className="text-xs font-extrabold text-brand uppercase tracking-wide">Lihat Semua</Link>
              </div>

              {loading ? (
                <div className="h-40 flex items-center justify-center text-ink-4">...</div>
              ) : (
                <div className="space-y-3">
                  {(data?.latest ?? []).map((it, idx) => (
                    <div key={idx} className="p-4 rounded-2xl border border-stone-warm hover:bg-surface/50 transition-colors flex items-start gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-stone-warm flex items-center justify-center flex-shrink-0">
                        <span className="text-[11px] font-extrabold text-ink-2 uppercase tracking-wide">{it.type}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink truncate">{it.title}</p>
                        <p className="text-xs text-ink-3 mt-1">{it.message}</p>
                      </div>
                      <div className="ml-auto text-[11px] font-bold text-ink-4">{it.created_at ? new Date(it.created_at).toLocaleString('id-ID') : ''}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'Kelola Jasa' && <SellerServices />}
        {activeTab === 'Pesanan' && <SellerOrders />}
        {activeTab === 'Data Rekening' && <SellerBankAccounts />}
        {activeTab === 'Riwayat Pencairan' && <SellerPayouts />}


        {activeTab === 'Chat' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-warm">
              <h3 className="font-heading font-extrabold text-ink mb-2">Chat</h3>
              <p className="text-ink-3 text-sm">Buka messenger chat dari sidebar untuk memilih percakapan.</p>
              <Link to="/seller/messages/0" className="mt-4 inline-flex items-center px-6 py-3 bg-brand hover:bg-brand-dark text-white rounded-2xl font-extrabold text-xs uppercase tracking-wide">
                Buka Chat
              </Link>
            </div>
          </motion.div>
        )}


      </main>
      </div>
    </div>
  );
}

