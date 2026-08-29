import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Eye, Check, X, FileText, ShieldCheck, ExternalLink } from 'lucide-react';
import { verificationApi } from '../../api/verification.api';
import type { SellerVerification } from '../../api/verification.api';
import { clsx } from 'clsx';
import { toast } from '../../components/ui/Toast';

export default function AdminSellerVerification() {
  const [verifications, setVerifications] = useState<SellerVerification[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SellerVerification | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');
  // dokumen yang sedang diperbesar agar admin dapat memeriksa KTP dengan jelas
  const [zoom, setZoom] = useState<{ label: string; url: string } | null>(null);

  const fetch = async () => {
    setLoading(true);
    const data = await verificationApi.fetchAll(filter);
    setVerifications(data);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, [filter]);

  const handleApprove = async (id: number) => {
    setActionLoading(true);
    try {
      await verificationApi.approve(id);
      setSelected(null);
      fetch();
    } catch (err: any) {
      alert(err?.message || 'Gagal menyetujui seller.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id: number) => {
    if (!rejectReason.trim()) return toast.error('Silakan masukkan alasan penolakan.');
    setActionLoading(true);
    try {
      await verificationApi.reject(id, rejectReason);
      setSelected(null);
      setRejectReason('');
      setShowRejectForm(false);
      fetch();
    } catch (err: any) {
      const msg = err?.message?.rejection_reason?.[0] || err?.message || 'Gagal menolak seller.';
      alert(msg);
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
      ) : verifications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-warm py-16 text-center">
          <ShieldCheck className="h-10 w-10 text-stone-warm mx-auto mb-3" />
          <p className="text-ink-4 font-medium">Tidak ada pengajuan berstatus {filter}.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-stone-warm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-surface text-[11px] font-extrabold text-ink-4 uppercase tracking-wide border-b border-stone-warm">
              <tr>
                <th className="px-6 py-4">Pemohon</th>
                <th className="px-6 py-4">No. Identitas</th>
                <th className="px-6 py-4">Telepon</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {verifications.map((v) => (
                <tr key={v.id} className="hover:bg-surface/50 transition-colors text-sm">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-extrabold text-ink">{v.full_name}</p>
                      <p className="text-xs text-ink-4">{v.user?.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-ink-3">{v.identity_number}</td>
                  <td className="px-6 py-4 text-ink-2">{v.phone}</td>
                  <td className="px-6 py-4">
                    <span className={clsx('px-2 py-1 rounded text-[11px] font-extrabold uppercase', statusColor[v.status])}>
                      {v.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-ink-4">
                    {new Date(v.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => { setSelected(v); setShowRejectForm(false); setRejectReason(''); }}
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
              className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-[var(--shadow-strong)] flex flex-col">
              <div className="p-6 border-b border-stone-warm flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand/10 text-brand rounded-xl flex items-center justify-center"><ShieldCheck className="h-5 w-5" /></div>
                  <div>
                    <h3 className="font-heading font-extrabold text-ink">Verifikasi Seller</h3>
                    <p className="text-xs text-ink-4">ID #{selected.id} · {selected.user?.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"><X className="h-5 w-5" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: Info */}
                  <div className="space-y-4">
                    <div className="space-y-3">
                      {[
                        { label: 'Nama Lengkap', value: selected.full_name },
                        { label: 'NIK', value: selected.identity_number },
                        { label: 'Telepon', value: selected.phone },
                        { label: 'Alamat', value: selected.address },
                        { label: 'Bank / E-Wallet', value: `${selected.bank_name || '-'} (${selected.bank_account_number || '-'})` },
                      ].map(({ label, value }) => (
                        <div key={label} className="p-4 bg-surface rounded-2xl">
                          <p className="text-[11px] text-ink-4 uppercase font-bold mb-1">{label}</p>
                          <p className="text-sm font-bold text-ink">{value}</p>
                        </div>
                      ))}
                      {selected.portfolio_link && (
                        <div className="p-4 bg-surface rounded-2xl">
                          <p className="text-[11px] text-ink-4 uppercase font-bold mb-1">Portfolio</p>
                          <a href={selected.portfolio_link} target="_blank" rel="noreferrer"
                            className="text-sm font-bold text-brand flex items-center gap-1 hover:underline">
                            <ExternalLink className="h-4 w-4" /> Buka Link
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-extrabold text-ink uppercase tracking-wide">Dokumen</p>
                      <p className="text-xs text-ink-4 -mt-1">Klik gambar untuk memperbesar dan memeriksa detail dokumen.</p>
                      {[
                        { label: 'KTP / Identitas', url: selected.identity_document },
                        { label: 'Selfie dengan KTP', url: selected.selfie_with_id },
                        { label: 'Buku Rekening', url: selected.bank_passbook },
                      ].map(({ label, url }) => {
                        const isPdf = !!url && /\.pdf($|\?)/i.test(url);
                        return (
                          <div key={label} className="p-3 bg-white border border-stone-warm rounded-2xl">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-surface rounded-xl flex items-center justify-center"><FileText className="h-4 w-4 text-ink-4" /></div>
                                <span className="text-sm font-bold text-ink-2">{label}</span>
                              </div>
                              {url && (
                                <a href={url} target="_blank" rel="noreferrer"
                                  className="text-[11px] font-extrabold text-brand uppercase tracking-wide flex items-center gap-1 hover:underline">
                                  <ExternalLink className="h-3 w-3" /> Tab Baru
                                </a>
                              )}
                            </div>

                            {!url ? (
                              <p className="text-xs text-ink-4 italic px-1">Dokumen tidak diunggah.</p>
                            ) : isPdf ? (
                              <a href={url} target="_blank" rel="noreferrer"
                                className="flex items-center gap-2 text-sm font-bold text-brand px-1 hover:underline">
                                <Eye className="h-4 w-4" /> Buka berkas PDF
                              </a>
                            ) : (
                              <button type="button" onClick={() => setZoom({ label, url })}
                                className="block w-full rounded-xl overflow-hidden border border-stone-warm hover:border-brand transition-all">
                                <img src={url} alt={label} className="w-full h-36 object-cover" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right: Selfie preview */}
                  <div className="space-y-4">
                    <button type="button" onClick={() => selected.selfie_with_id && setZoom({ label: 'Selfie dengan KTP', url: selected.selfie_with_id })}
                      className="block w-full aspect-square bg-stone-warm rounded-3xl overflow-hidden border border-stone-warm hover:border-brand transition-all">
                      <img src={selected.selfie_with_id} alt="Selfie dengan KTP" className="w-full h-full object-cover" />
                    </button>
                    {selected.status === 'rejected' && selected.rejection_reason && (
                      <div className="p-4 bg-red-50 border border-red-100 rounded-2xl">
                        <p className="text-xs font-extrabold text-red-600 mb-1">Alasan Penolakan Sebelumnya</p>
                        <p className="text-sm text-red-700">{selected.rejection_reason}</p>
                      </div>
                    )}
                  </div>
                </div>

                {showRejectForm && (
                  <div className="mt-6 space-y-3">
                    <label className="text-sm font-extrabold text-ink">Alasan Penolakan <span className="text-red-400">*</span></label>
                    <textarea rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                      placeholder="Jelaskan alasan penolakan secara spesifik..."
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
                    {actionLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="h-5 w-5" /> Setujui Jadi Seller</>}
                  </button>
                </div>
              )}

              {selected.status === 'approved' && !showRejectForm && (
                <div className="p-6 border-t border-stone-warm flex gap-3">
                  <button onClick={() => setShowRejectForm(true)} disabled={actionLoading}
                    className="w-full py-3 bg-white border border-stone-warm text-red-500 rounded-2xl font-extrabold hover:bg-red-50 transition-all flex items-center justify-center gap-2">
                    <X className="h-5 w-5" /> Turunkan Status (Tolak)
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

      {/* Pratinjau dokumen ukuran penuh agar KTP dapat diperiksa dengan jelas */}
        {zoom && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80"
            onClick={() => setZoom(null)}>
            <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
              className="max-w-5xl w-full" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white font-extrabold text-sm uppercase tracking-wide">{zoom.label}</p>
                <div className="flex items-center gap-3">
                  <a href={zoom.url} target="_blank" rel="noreferrer"
                    className="text-white/80 hover:text-white text-xs font-bold flex items-center gap-1">
                    <ExternalLink className="h-4 w-4" /> Buka di tab baru
                  </a>
                  <button onClick={() => setZoom(null)} className="text-white/80 hover:text-white p-1" aria-label="Tutup pratinjau">
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
              <img src={zoom.url} alt={zoom.label}
                className="w-full max-h-[80vh] object-contain bg-white rounded-2xl" />
            </motion.div>
          </div>
        )}
    </div>
  );
}
