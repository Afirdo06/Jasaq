import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Eye, DollarSign, LayoutGrid, Trash2 } from 'lucide-react';
import type { Service } from '../../types/service';
import { serviceApi } from '../../api/service.api';
import { toast } from '../../components/ui/Toast';

function StatusBadge({ status }: { status: Service['status'] | string }) {
  const s = String(status ?? '').toLowerCase();

  const map: Record<string, { label: string; className: string }> = {
    active: { label: 'Aktif', className: 'bg-success/10 text-success border border-success/30' },
    pending: { label: 'Menunggu Review', className: 'bg-amber-50 text-amber-700 border border-amber-200' },
    rejected: { label: 'Ditolak', className: 'bg-red-50 text-red-700 border border-red-200' },
    inactive: { label: 'Nonaktif', className: 'bg-surface text-ink-2 border border-stone-warm' },
    banned: { label: 'Nonaktif', className: 'bg-surface text-ink-2 border border-stone-warm' },
    nonaktif: { label: 'Nonaktif', className: 'bg-surface text-ink-2 border border-stone-warm' },
    nonaktifkan: { label: 'Nonaktif', className: 'bg-surface text-ink-2 border border-stone-warm' },
  };

  const v = map[s] ?? { label: String(status ?? '-'), className: 'bg-surface text-ink-2 border border-stone-warm' };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${v.className}`}>
      {v.label}
    </span>
  );
}

export default function SellerServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | string | null>(null);

  const handleDelete = async (sv: Service) => {
    if (!window.confirm(`Hapus jasa "${sv.title}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setDeletingId(sv.id);
    try {
      await serviceApi.removeMine(sv.id);
      setServices((prev) => prev.filter((s) => s.id !== sv.id));
      toast.success('Data jasa berhasil dihapus.');
    } catch (err: any) {
      alert(err?.message ?? 'Gagal menghapus jasa. Jasa mungkin masih terkait pesanan aktif.');
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoading(true);
      try {
        const data = await serviceApi.fetchMyServices();
        if (mounted) setServices(Array.isArray(data) ? data : []);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const header = useMemo(
    () => (
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-light rounded-2xl flex items-center justify-center">
            <LayoutGrid className="h-5 w-5 text-brand" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-ink">Kelola Jasa</h3>
            <p className="text-xs text-ink-3">Daftar jasa milik seller. Update status & pantau performa.</p>
          </div>
        </div>

        <Link
          to="/seller/services/create"
          className="inline-flex items-center gap-2 px-5 py-3 bg-brand hover:bg-brand-dark text-white rounded-2xl font-extrabold text-xs uppercase tracking-wide shadow-xl shadow-brand/20 transition-all active:scale-95"
        >
          <Plus className="h-4 w-4" /> Tambah Jasa Baru
        </Link>
      </div>
    ),
    []
  );

  return (
    <div className="card p-6">
      {header}

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-16 text-ink-4 text-sm">
          Kamu belum memiliki jasa. Klik tombol <b>Tambah Jasa Baru</b> untuk mulai.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {services.map((sv) => (
            <div key={sv.id} className="p-4 rounded-2xl border border-stone-warm hover:bg-surface transition-colors flex gap-4">
              <div className="w-20 h-20 rounded-2xl bg-surface border border-stone-warm overflow-hidden flex-shrink-0">
                {sv.thumbnail ? (
                  <img src={sv.thumbnail} alt={sv.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-ink-4 text-xs">No Image</div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-extrabold text-ink truncate">{sv.title}</h4>
                      <StatusBadge status={sv.status} />
                    </div>
                    <p className="text-xs text-ink-3 mt-2 truncate">Kategori: {sv.category?.name ?? '-'}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <DollarSign className="h-3.5 w-3.5 text-brand" />
                      <p className="text-sm font-extrabold text-ink">Rp {Number(sv.price ?? 0).toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Link
                    to={`/seller/services/${sv.id}`}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-stone-warm text-ink-3 hover:bg-surface transition-colors"
                    aria-label="Detail"
                  >
                    <Eye className="h-4 w-4" />
                    Detail
                  </Link>

                  <Link
                    to={`/seller/services/${sv.id}?edit=1`}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-brand/10 text-brand border border-brand/20 hover:bg-brand/15 transition-colors"
                    aria-label="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={deletingId === sv.id}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 transition-colors disabled:opacity-50"
                    onClick={() => handleDelete(sv)}
                    aria-label="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                    {deletingId === sv.id ? 'Menghapus...' : 'Hapus'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

