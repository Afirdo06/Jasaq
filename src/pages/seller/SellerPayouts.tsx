import { useEffect, useState } from 'react';
import { sellerBalanceService } from '../../services/sellerBalance.service';
import { Landmark, Check, Clock, Loader2 } from 'lucide-react';

const statusMeta: Record<string, { label: string; className: string; icon: any }> = {
  pending: { label: 'Menunggu Diproses', className: 'bg-amber-50 text-amber-700 border border-amber-100', icon: Clock },
  processing: { label: 'Sedang Diproses', className: 'bg-brand-light text-brand', icon: Loader2 },
  transferred: { label: 'Sudah Ditransfer', className: 'bg-success/10 text-success border border-success/15', icon: Check },
  failed: { label: 'Gagal', className: 'bg-red-50 text-red-600', icon: Clock },
};

export default function SellerPayouts() {
  const [settlements, setSettlements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    sellerBalanceService
      .fetchSettlements()
      .then((data: any) => setSettlements(Array.isArray(data) ? data : []))
      .catch(() => setSettlements([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 bg-brand-light rounded-2xl flex items-center justify-center">
          <Landmark className="h-5 w-5 text-brand" />
        </div>
        <div>
          <h3 className="font-heading font-bold text-ink">Riwayat Pencairan</h3>
          <p className="text-xs text-ink-3">Status pencairan dana ke rekening bank Anda.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
        </div>
      ) : settlements.length === 0 ? (
        <div className="text-center py-16 text-ink-4 text-sm">Belum ada riwayat pencairan.</div>
      ) : (
        <div className="space-y-3">
          {settlements.map((s) => {
            const meta = statusMeta[s.status] ?? statusMeta.pending;
            const Icon = meta.icon;
            return (
              <div key={s.id} className="p-4 rounded-2xl border border-stone-warm hover:bg-surface transition-colors flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{s.order?.order_code ? `Order #${s.order.order_code}` : '—'}</p>
                  <p className="text-xs text-ink-3 mt-1">
                    {s.bank_account ? `${s.bank_account.bank_name} • ${s.bank_account.account_number}` : ''}
                  </p>
                  <span className={`inline-flex items-center gap-1 mt-2 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${meta.className}`}>
                    <Icon className="h-3 w-3" /> {meta.label}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-ink">Rp {Number(s.net_amount ?? 0).toLocaleString('id-ID')}</p>
                  <p className="text-[11px] text-ink-3 mt-1">
                    {s.transferred_at ? new Date(s.transferred_at).toLocaleDateString('id-ID') : (s.created_at ? new Date(s.created_at).toLocaleDateString('id-ID') : '')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
