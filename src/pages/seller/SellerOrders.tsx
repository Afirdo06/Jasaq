import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderService, type LegacyOrder } from '../../services/order.service';
import { ShoppingCart, ChevronRight } from 'lucide-react';

function StatusBadge({ status }: { status: string }) {
  const s = String(status).toLowerCase();
  const styles: Record<string, string> = {
    pending: 'bg-accent-light text-accent-dark',
    paid: 'bg-brand-light text-brand',
    completed: 'bg-surface-2 text-ink-2 border border-stone-warm',
    cancelled: 'bg-red-50 text-red-600',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide ${styles[s] || 'bg-surface-2 text-ink-3'}`}>
      {status}
    </span>
  );
}

function WorkStageBadge({ order }: { order: LegacyOrder }) {
  if (order.status !== 'paid') return null;
  const stage = order.workStage;
  if (stage === 'delivered') {
    return <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-success/10 text-success">Menunggu Tinjauan Buyer</span>;
  }
  if (stage === 'revision_requested') {
    return <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-amber-50 text-amber-700">Perlu Revisi</span>;
  }
  return <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-surface-2 text-ink-3">Perlu Dikerjakan</span>;
}

export default function SellerOrders() {
  const [orders, setOrders] = useState<LegacyOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    orderService
      .getOrders()
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-light rounded-2xl flex items-center justify-center">
            <ShoppingCart className="h-5 w-5 text-brand" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-ink">Pesanan</h3>
            <p className="text-xs text-ink-3">Kelola status pesanan dan pantau progress.</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-ink-4 text-sm">Belum ada pesanan.</div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/seller/orders/${o.id}`}
              className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-stone-warm hover:bg-surface transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-extrabold text-brand text-xs">{o.orderCode ?? `#${o.id}`}</span>
                  <StatusBadge status={o.status} />
                  <WorkStageBadge order={o} />
                </div>
                <p className="text-sm font-semibold text-ink truncate mt-2">{o.serviceTitle}</p>
                <p className="text-xs text-ink-3">Buyer: {o.buyer?.name ?? '—'}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-sm font-extrabold text-ink">Rp {Number(o.price ?? 0).toLocaleString('id-ID')}</p>
                  <p className="text-[11px] text-ink-3 mt-1">{o.createdAt ? new Date(o.createdAt).toLocaleDateString('id-ID') : ''}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-ink-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
