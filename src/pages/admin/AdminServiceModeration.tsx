import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Eye, Check, X, Clock, LayoutGrid, ShieldAlert, AlertCircle, Trash2 } from 'lucide-react';

import { serviceApi } from '../../api/service.api';
import { clsx } from 'clsx';
import { toast } from '../../components/ui/Toast';



type Service = any;

export default function AdminServiceModeration() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Service | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');

  const fetch = async () => {
    setLoading(true);
    const data = await serviceApi.fetchAdminServices(filter);
    setServices(data);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [filter]);

  const handleApprove = async (id: number) => {
    setActionLoading(true);
    try {
      await serviceApi.approve(id);
      setSelected(null);
      fetch();
    } catch (err: any) {
      alert(err?.message || 'Gagal menyetujui jasa.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id: number) => {
    if (!rejectReason.trim()) return toast.error('Silakan masukkan alasan penolakan.');
    setActionLoading(true);
    try {
      await serviceApi.reject(id, rejectReason);
      setSelected(null);
      setRejectReason('');
      setShowRejectForm(false);
      fetch();
    } catch (err: any) {
      const msg = err?.message?.rejection_reason?.[0] || err?.message || 'Gagal menolak jasa.';
      alert(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveService = async (id: number) => {
    const ok = confirm('Hapus/Nonaktifkan jasa ini?');
    if (!ok) return;

    setActionLoading(true);
    try {
      await serviceApi.remove(id);
      setSelected(null);
      setShowRejectForm(false);
      setRejectReason('');
      fetch();
    } catch (err: any) {
      alert(err?.message || 'Gagal menghapus jasa.');
    } finally {
      setActionLoading(false);
    }
  };

  const statusColor: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-success/15 text-success',
    rejected: 'bg-red-100 text-red-600',
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(['pending', 'approved', 'rejected'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={clsx('px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-all',
              filter === s ? 'bg-brand text-white shadow-lg' : 'bg-white border border-stone-warm text-ink-3 hover:bg-surface')}>
            {s === 'pending' ? 'Pending' : s === 'approved' ? 'Approved' : 'Rejected'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" /></div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-warm py-16 text-center">
          <LayoutGrid className="h-10 w-10 text-stone-warm mx-auto mb-3" />
          <p className="text-ink-4 font-medium">Tidak ada jasa berstatus {filter}.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-stone-warm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-surface text-[11px] font-extrabold text-ink-4 uppercase tracking-wide border-b border-stone-warm">
              <tr>
                <th className="px-6 py-4">Jasa</th>
                <th className="px-6 py-4">Seller</th>
                <th className="px-6 py-4">Harga</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {services.map((s: any) => (
                <tr key={s.id} className="hover:bg-surface/50 transition-colors text-sm">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {s.thumbnail && <img src={s.thumbnail} alt="" loading="lazy" className="w-12 h-8 rounded-lg object-cover bg-stone-warm" />}
                      <span className="font-bold text-ink max-w-[180px] truncate">{s.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-ink-2">{s.seller?.name || 'Seller'}</td>
                  <td className="px-6 py-4 font-extrabold">Rp {Number(s.price).toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4 text-ink-3">{s.category?.name || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={clsx('px-2 py-1 rounded text-[11px] font-extrabold uppercase', statusColor[s.status])}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => { setSelected(s); setShowRejectForm(false); setRejectReason(''); }}
                      className="p-2 bg-brand/10 text-brand rounded-xl hover:bg-brand hover:text-white transition-all">
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-[var(--shadow-strong)] flex flex-col">
              <div className="p-6 border-b border-stone-warm flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center"><LayoutGrid className="h-5 w-5" /></div>
                  <div>
                    <h3 className="font-heading font-extrabold text-ink">Review Jasa</h3>
                    <p className="text-xs text-ink-4">ID #{selected.id}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"><X className="h-5 w-5" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {selected.thumbnail && (
                  <img src={selected.thumbnail} alt="" loading="lazy" className="w-full h-48 object-cover rounded-2xl" />
                )}
                <div>
                  <h4 className="text-xl font-heading font-extrabold text-ink mb-1">{selected.title}</h4>
                  {selected.short_description && <p className="text-sm text-ink-3 mb-3">{selected.short_description}</p>}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="p-3 bg-surface rounded-2xl text-center">
                      <p className="text-[11px] text-ink-4 uppercase font-bold mb-1">Harga</p>
                      <p className="font-extrabold text-ink">Rp {Number(selected.price).toLocaleString('id-ID')}</p>
                    </div>
                    <div className="p-3 bg-surface rounded-2xl text-center">
                      <p className="text-[11px] text-ink-4 uppercase font-bold mb-1">Waktu Kirim</p>
                      <p className="font-extrabold text-ink">{selected.delivery_days} Hari</p>
                    </div>
                    <div className="p-3 bg-surface rounded-2xl text-center">
                      <p className="text-[11px] text-ink-4 uppercase font-bold mb-1">Revisi</p>
                      <p className="font-extrabold text-ink">{selected.revision_limit}×</p>
                    </div>
                  </div>
                  <div className="p-4 bg-surface rounded-2xl text-sm text-ink-2 leading-relaxed whitespace-pre-wrap">{selected.description}</div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-100 rounded-2xl">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-extrabold text-xs">{selected.seller?.name?.[0]}</div>
                  <div>
                    <p className="text-sm font-extrabold text-ink">{selected.seller?.name}</p>
                    <p className="text-xs text-ink-4">Seller</p>
                  </div>
                </div>

                {selected.status === 'rejected' && selected.rejection_reason && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl">
                    <p className="text-xs font-extrabold text-red-600 uppercase mb-1">Alasan Penolakan Sebelumnya</p>
                    <p className="text-sm text-red-700">{selected.rejection_reason}</p>
                  </div>
                )}

                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl">
                  <div className="flex items-center gap-2 text-amber-700 text-xs font-extrabold mb-2"><ShieldAlert className="h-4 w-4" /> Panduan Moderasi</div>
                  <ul className="text-xs text-amber-600 space-y-1">
                    <li>• Pastikan jasa tidak melanggar hukum atau SARA</li>
                    <li>• Deskripsi harus jelas dan tidak menyesatkan</li>
                    <li>• Harga harus wajar dan realistis</li>
                  </ul>
                </div>

                {showRejectForm && (
                  <div className="space-y-3">
                    <label className="text-sm font-extrabold text-ink">Alasan Penolakan <span className="text-red-400">*</span></label>
                    <textarea rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                      placeholder="Jelaskan alasan penolakan secara spesifik agar seller dapat memperbaiki jasanya..."
                      className="w-full px-4 py-3 bg-surface border border-stone-warm rounded-2xl outline-none focus:ring-2 focus:ring-red-400 text-sm" />
                  </div>
                )}
              </div>

              {selected.status !== 'approved' && !showRejectForm && (
                <div className="p-6 border-t border-stone-warm flex gap-3">
                  {selected.status === 'pending' && (
                    <button onClick={() => setShowRejectForm(true)} disabled={actionLoading}
                      className="flex-1 py-3 bg-white border border-stone-warm text-red-500 rounded-2xl font-extrabold hover:bg-red-50 transition-all flex items-center justify-center gap-2">
                      <X className="h-5 w-5" /> Tolak
                    </button>
                  )}
                  <button onClick={() => handleApprove(selected.id)} disabled={actionLoading}
                    className="flex-[2] py-3 bg-brand text-white rounded-2xl font-extrabold shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                    {actionLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="h-5 w-5" /> Setujui & Tayangkan</>}
                  </button>
                </div>
              )}

              {/* Remove button (always available when not rejecting form) */}
              {!showRejectForm && (
                <div className="px-6 pb-6 flex gap-3">
                  <button
                    onClick={() => handleRemoveService(selected.id)}
                    disabled={actionLoading}
                    className="flex-1 py-3 bg-red-50 border border-red-200 text-red-600 rounded-2xl font-extrabold hover:bg-red-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    title="Hapus/Nonaktifkan jasa"
                  >
                    <Trash2 className="h-5 w-5" /> Hapus
                  </button>
                </div>
              )}


              {selected.status === 'approved' && !showRejectForm && (
                <div className="p-6 border-t border-stone-warm flex gap-3">
                  <button onClick={() => setShowRejectForm(true)} disabled={actionLoading}
                    className="w-full py-3 bg-white border border-stone-warm text-red-500 rounded-2xl font-extrabold hover:bg-red-50 transition-all flex items-center justify-center gap-2">
                    <X className="h-5 w-5" /> Turunkan Jasa (Tolak)
                  </button>
                </div>
              )}

              {showRejectForm && (
                <div className="p-6 border-t border-stone-warm flex gap-3">
                  <button onClick={() => setShowRejectForm(false)} className="flex-1 py-3 bg-white border border-stone-warm rounded-2xl font-extrabold text-ink-3 hover:bg-surface transition-all">Batal</button>
                  <button onClick={() => handleReject(selected.id)} disabled={actionLoading}
                    className="flex-[2] py-3 bg-red-500 text-white rounded-2xl font-extrabold hover:bg-red-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                    {actionLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><X className="h-5 w-5" /> Konfirmasi Tolak</>}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
    </div>
  );
}
