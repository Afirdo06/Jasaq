import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { ShoppingBag, CreditCard, Clock, ChevronRight, BadgeCheck } from 'lucide-react';
import { useApp } from '../../App';
import { orderService } from '../../services/order.service';

function StatusBadge({ status }: { status: string }) {
  const s = String(status).toLowerCase();
  const styles: Record<string, string> = {
    pending:    'bg-accent-light text-accent-dark',
    paid:       'bg-brand-light text-brand',
    processing: 'bg-success/10 text-success',
    in_progress:'bg-success/10 text-success',
    accepted:   'bg-success/10 text-success',
    completed:  'bg-surface-2 text-ink-2 border border-stone-warm',
    cancelled:  'bg-red-50 text-red-600',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${styles[s] || 'bg-surface-2 text-ink-3'}`}>
      {status}
    </span>
  );
}

export default function BuyerDashboard() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [localOrders, setLocalOrders] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    orderService.getOrders().then(orders => {
      setLocalOrders(orders);
      setIsLoading(false);
    }).catch(() => {
      setLocalOrders([]);
      setIsLoading(false);
    });
  }, []);

  const activeOrders = localOrders.filter(order =>
    ['paid', 'processing', 'in_progress', 'accepted'].includes(String(order.status).toLowerCase())
  );
  const totalSpent = localOrders.reduce((sum, order) => sum + Number(order.price || 0), 0);
  const recentOrders = localOrders.slice(0, 3);

  const stats = [
    { label: 'Total Pesanan',    value: localOrders.length.toString(),                 icon: <ShoppingBag className="h-5 w-5 text-brand" />,      bg: 'bg-brand-light' },
    { label: 'Pesanan Aktif',   value: activeOrders.length.toString(),                icon: <Clock className="h-5 w-5 text-success" />,       bg: 'bg-success/10' },
    { label: 'Total Pengeluaran', value: `Rp ${totalSpent.toLocaleString('id-ID')}`, icon: <CreditCard className="h-5 w-5 text-accent-dark" />,  bg: 'bg-accent-light' },
  ];

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Header */}
        <header className="mb-10">
          <p className="eyebrow mb-1">Panel Pembeli</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-headline text-ink">Halo, {user?.name}!</h1>
            {user?.buyer_verified_at ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-success/10 text-success rounded-full text-xs font-bold">
                <BadgeCheck className="h-3.5 w-3.5" /> Buyer Terverifikasi
              </span>
            ) : (
              <Link
                to="/buyer/verify-identity"
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-light text-brand rounded-full text-xs font-bold hover:underline"
              >
                <BadgeCheck className="h-3.5 w-3.5" /> Verifikasi identitas untuk lencana kepercayaan
              </Link>
            )}
          </div>
          <p className="text-sm text-ink-3 mt-1.5">Ringkasan pesanan aktif dan terakhir kamu.</p>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {stats.map((stat, i) => (
            <div key={i} className="card p-6 flex items-center gap-5">
              <div className={`p-3.5 ${stat.bg} rounded-2xl shrink-0`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-xs font-semibold text-ink-4 uppercase tracking-wider mb-1">{stat.label}</p>
                <p className="text-xl font-heading font-extrabold text-ink">{isLoading ? '—' : stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">

            {/* Active Orders */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-heading font-bold text-ink">Pesanan Aktif</h2>
                  <p className="text-xs text-ink-3 mt-0.5">Tinjau pesanan yang sedang berjalan saat ini.</p>
                </div>
                <button className="text-sm font-semibold text-brand flex items-center gap-1 hover:text-brand-dark transition-colors">
                  Lihat Semua <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-surface border-b border-stone-warm">
                      <tr>
                        <th className="px-6 py-3.5 text-xs font-semibold text-ink-4 uppercase tracking-wider">Jasa</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-ink-4 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3.5 text-xs font-semibold text-ink-4 uppercase tracking-wider text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-warm/50 text-sm">
                      {isLoading ? (
                        <tr>
                          <td colSpan={3} className="px-6 py-12 text-center">
                            <div className="h-5 w-5 border-2 border-brand/20 border-t-brand rounded-full animate-spin mx-auto" />
                          </td>
                        </tr>
                      ) : activeOrders.length > 0 ? activeOrders.map((order: any) => (
                        <tr
                          key={order.id}
                          className="hover:bg-surface transition-colors cursor-pointer"
                          onClick={() => navigate(`/buyer/orders/${order.id}`)}
                        >
                          <td className="px-6 py-4">

                            <div className="flex items-center gap-3">
                              {order.thumbnail ? (
                                <img
                                  src={order.thumbnail}
                                  loading="lazy"
                                  className="w-10 h-10 rounded-xl shrink-0 object-cover border border-stone-warm"
                                  alt=""
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center shrink-0">
                                  <ShoppingBag className="h-4 w-4 text-brand" />
                                </div>
                              )}
                              <span className="font-semibold text-ink line-clamp-1">{order.serviceTitle}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="px-6 py-4 text-right font-semibold text-ink">
                            Rp {Number(order.price).toLocaleString('id-ID')}
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={3} className="px-6 py-16 text-center text-ink-4 text-sm">
                            Tidak ada pesanan aktif saat ini.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Recent Orders */}
            <section>
              <div className="mb-5">
                <h2 className="text-lg font-heading font-bold text-ink">Riwayat Pesanan Terakhir</h2>
                <p className="text-xs text-ink-3 mt-0.5">Ringkasan pesanan terbaru yang telah kamu lakukan.</p>
              </div>
              <div className="card divide-y divide-stone-warm/50">
                {isLoading ? (
                  <div className="px-6 py-12 text-center">
                    <div className="h-5 w-5 border-2 border-brand/20 border-t-brand rounded-full animate-spin mx-auto" />
                  </div>
                ) : recentOrders.length > 0 ? recentOrders.map((order: any) => (
                  <div key={order.id} className="flex items-start justify-between px-6 py-5 gap-4 hover:bg-surface transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink truncate text-sm">{order.serviceTitle}</p>
                      <p className="text-xs text-ink-4 mt-1">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('id-ID') : 'Tanggal tidak tersedia'}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1.5">
                      <p className="font-semibold text-ink text-sm">
                        Rp {Number(order.price).toLocaleString('id-ID')}
                      </p>
                      <p className="text-[11px] uppercase tracking-wider text-ink-4">{order.status}</p>
                    </div>
                  </div>
                )) : (
                  <div className="px-6 py-16 text-center text-ink-4 text-sm">Belum ada riwayat pesanan.</div>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            <div className="card p-6 space-y-5">
              <h3 className="font-heading font-bold text-ink">Ringkasan Pembeli</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-ink-3">Total pesanan aktif</span>
                  <span className="font-semibold text-ink">{isLoading ? '—' : activeOrders.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-3">Total pengeluaran</span>
                  <span className="font-semibold text-ink">Rp {isLoading ? '—' : totalSpent.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-ink-3">Status akun</span>
                  <span className="font-semibold text-ink">Buyer</span>
                </div>
              </div>
              <div className="h-px bg-stone-warm" />
              <Link to="/buyer/become-seller" className="btn-primary w-full justify-center text-sm py-3">
                Ajukan Jadi Seller
              </Link>
            </div>

            <div className="card p-6">
              <h3 className="font-heading font-bold text-ink mb-2">Jelajahi Jasa</h3>
              <p className="text-xs text-ink-3 mb-4 leading-relaxed">Temukan jasa kreatif dari seller terverifikasi.</p>
              <Link to="/services" className="btn-secondary w-full justify-center text-sm py-2.5">
                Temukan Jasa →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
