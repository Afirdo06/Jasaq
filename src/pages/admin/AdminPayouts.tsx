import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Landmark, Check, AlertCircle, Copy, Loader2, Search, RefreshCw } from 'lucide-react';
import { adminApi } from '../../api/admin.api';

type Tab = 'pending' | 'processing' | 'transferred';

export default function AdminPayouts() {
  const [settlements, setSettlements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [processModal, setProcessModal] = useState<{ isOpen: boolean; settlement: any | null }>({
    isOpen: false,
    settlement: null,
  });
  const [transferReference, setTransferReference] = useState('');

  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; settlement: any | null }>({
    isOpen: false,
    settlement: null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchSettlements = () => {
    setLoading(true);
    adminApi
      .fetchSettlements()
      .then((data) => setSettlements(data))
      .catch((err) => console.error('Failed to fetch settlements:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSettlements();
  }, []);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await adminApi.generateSettlements();
      const createdCount = res?.created_count ?? 0;
      const errors: string[] = res?.errors ?? [];

      if (createdCount > 0) {
        setSuccessMessage(`${createdCount} settlement baru berhasil dibuat.`);
        setTimeout(() => setSuccessMessage(null), 4000);
      }

      if (errors.length > 0) {
        alert(
          `${createdCount} settlement dibuat. ${errors.length} order dilewati karena belum siap:\n\n` +
          errors.join('\n')
        );
      } else if (createdCount === 0) {
        alert('Tidak ada order baru yang siap dibuatkan settlement (order harus sudah dibayar & escrow-nya sudah dirilis).');
      }

      fetchSettlements();
    } catch (err: any) {
      alert('Gagal membuat settlement: ' + (err?.message || 'Error server.'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleProcess = async () => {
    if (!processModal.settlement || !transferReference.trim()) return;
    setIsSubmitting(true);
    try {
      await adminApi.processSettlement(processModal.settlement.id, transferReference.trim());
      setProcessModal({ isOpen: false, settlement: null });
      setTransferReference('');
      setSuccessMessage('Settlement ditandai sedang diproses.');
      fetchSettlements();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      alert('Gagal memproses settlement: ' + (err?.message || 'Error server.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmTransfer = async () => {
    if (!confirmModal.settlement) return;
    setIsSubmitting(true);
    try {
      await adminApi.confirmSettlementTransfer(confirmModal.settlement.id);
      setConfirmModal({ isOpen: false, settlement: null });
      setSuccessMessage('Transfer berhasil dikonfirmasi! Seller telah dinotifikasi.');
      fetchSettlements();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      alert('Gagal mengonfirmasi transfer: ' + (err?.message || 'Error server.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const counts = {
    pending: settlements.filter((s) => s.status === 'pending').length,
    processing: settlements.filter((s) => s.status === 'processing').length,
    transferred: settlements.filter((s) => s.status === 'transferred').length,
  };

  const filtered = settlements.filter((s) => {
    if (s.status !== activeTab) return false;
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      (s.order?.order_code || '').toLowerCase().includes(query) ||
      (s.seller?.name || '').toLowerCase().includes(query) ||
      (s.bank_account?.bank_name || '').toLowerCase().includes(query) ||
      (s.bank_account?.account_number || '').includes(query)
    );
  });

  const tabLabel: Record<Tab, string> = {
    pending: 'Perlu Diproses',
    processing: 'Sedang Diproses',
    transferred: 'Sudah Ditransfer',
  };

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-success/10 border border-success/15 text-success rounded-2xl flex items-start gap-3 shadow-md shadow-success/5"
          >
            <Landmark className="h-5 w-5 text-success shrink-0 mt-0.5" />
            <p className="text-sm font-bold">{successMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 py-2">
        <div className="flex bg-stone-warm p-1 rounded-2xl self-start overflow-x-auto">
          {(['pending', 'processing', 'transferred'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-200 whitespace-nowrap ${
                activeTab === tab ? 'bg-white text-brand shadow-sm' : 'text-ink-3 hover:text-ink-2'
              }`}
            >
              {tabLabel[tab]} ({counts[tab]})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative max-w-sm w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-ink-4">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Cari order, seller, bank..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-stone-warm rounded-2xl text-xs font-medium focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="shrink-0 flex items-center gap-2 px-4 py-3 bg-ink hover:bg-ink text-white rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Generate Settlement
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-stone-warm py-16 text-center shadow-sm">
          <Landmark className="h-12 w-12 text-ink-4 mx-auto mb-4" />
          <p className="text-ink-4 font-bold text-base">Tidak ada settlement pada tahap ini.</p>
          <p className="text-ink-4 text-xs mt-1">
            Order yang sudah dikonfirmasi selesai oleh Buyer & Seller akan muncul setelah "Generate Settlement".
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] shadow-sm border border-stone-warm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface border-b border-stone-warm">
                <tr>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide">Order & Seller</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide">Rekening Tujuan</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide">Jumlah Bersih</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface text-sm">
                {filtered.map((s) => {
                  const bank = s.bank_account;
                  return (
                    <tr key={s.id} className="hover:bg-surface/30 transition-colors">
                      <td className="px-6 py-5">
                        <div className="space-y-1">
                          <p className="font-mono font-extrabold text-brand text-xs">#{s.order?.order_code}</p>
                          <p className="font-bold text-ink">{s.seller?.name}</p>
                          <p className="text-xs text-ink-4 font-medium">{s.seller?.email}</p>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        {bank ? (
                          <div className="space-y-1 bg-surface p-3 rounded-2xl border border-stone-warm max-w-[240px]">
                            <div className="flex items-center gap-1.5">
                              <Landmark className="h-3.5 w-3.5 text-ink-3 shrink-0" />
                              <span className="text-xs font-extrabold text-ink uppercase tracking-tight">{bank.bank_name}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-ink-2 tracking-wider">{bank.account_number}</span>
                              <button
                                onClick={() => handleCopy(bank.account_number, String(s.id))}
                                className="text-ink-4 hover:text-brand transition-colors p-1"
                                title="Salin Rekening"
                              >
                                {copiedId === String(s.id) ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                              </button>
                            </div>
                            <p className="text-[11px] font-bold text-ink-4 uppercase truncate">a.n. {bank.account_holder_name}</p>
                          </div>
                        ) : (
                          <div className="text-xs text-amber-600 bg-amber-50 border border-amber-100 p-3 rounded-2xl flex items-center gap-2 max-w-[240px]">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span className="font-semibold leading-snug">Rekening tidak ditemukan.</span>
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <div className="space-y-0.5">
                          <p className="font-extrabold text-success text-base">Rp {Number(s.net_amount).toLocaleString('id-ID')}</p>
                          {Number(s.platform_fee) > 0 && (
                            <p className="text-[11px] text-ink-4 font-bold uppercase tracking-wider">
                              Fee: Rp {Number(s.platform_fee).toLocaleString('id-ID')}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-5 text-right">
                        {s.status === 'pending' && (
                          <button
                            onClick={() => setProcessModal({ isOpen: true, settlement: s })}
                            className="px-4 py-2.5 rounded-2xl text-xs font-extrabold uppercase tracking-wider shadow-sm transition-all duration-200 active:scale-95 bg-brand hover:bg-brand-dark text-white shadow-brand/10 hover:shadow-brand/20"
                          >
                            Proses Transfer
                          </button>
                        )}
                        {s.status === 'processing' && (
                          <button
                            onClick={() => setConfirmModal({ isOpen: true, settlement: s })}
                            className="px-4 py-2.5 rounded-2xl text-xs font-extrabold uppercase tracking-wider shadow-sm transition-all duration-200 active:scale-95 bg-success hover:brightness-90 text-white"
                          >
                            Konfirmasi Selesai
                          </button>
                        )}
                        {s.status === 'transferred' && (
                          <div className="inline-flex flex-col items-end gap-1">
                            <span className="px-3 py-1.5 bg-success/15 text-success rounded-xl text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                              <Check className="h-3 w-3" /> Transferred
                            </span>
                            <span className="text-[11px] text-ink-4 font-semibold">
                              {s.transferred_at ? new Date(s.transferred_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Process Modal — enter transfer reference to move pending -> processing */}
        {processModal.isOpen && processModal.settlement && (
          <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-[var(--shadow-strong)] space-y-6 border border-stone-warm/50"
            >
              <div className="space-y-2">
                <h3 className="text-xl font-heading font-extrabold text-ink tracking-tight">Proses Transfer</h3>
                <p className="text-sm font-medium text-ink-3 leading-relaxed">
                  Lakukan transfer manual ke rekening seller, lalu masukkan nomor referensi transfer sebagai bukti.
                </p>
              </div>

              <div className="p-4 bg-surface rounded-2xl border border-stone-warm space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-ink-4 uppercase">Bank Tujuan:</span>
                  <span className="font-extrabold text-ink uppercase">{processModal.settlement.bank_account?.bank_name}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-ink-4 uppercase">No. Rekening:</span>
                  <span className="font-mono font-extrabold text-ink tracking-wider">{processModal.settlement.bank_account?.account_number}</span>
                </div>
                <div className="h-px bg-stone-warm/60 my-1"></div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-ink-4 uppercase">Jumlah Transfer:</span>
                  <span className="text-lg font-extrabold text-success">Rp {Number(processModal.settlement.net_amount).toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-ink-4 uppercase tracking-wide">Nomor Referensi Transfer</label>
                <input
                  type="text"
                  value={transferReference}
                  onChange={(e) => setTransferReference(e.target.value)}
                  placeholder="Contoh: TRX20260805001"
                  className="mt-1 w-full px-4 py-3 bg-surface border border-stone-warm rounded-2xl text-sm font-medium focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setProcessModal({ isOpen: false, settlement: null }); setTransferReference(''); }}
                  className="flex-1 py-4 bg-stone-warm hover:bg-stone-warm text-ink-2 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all duration-200"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isSubmitting || !transferReference.trim()}
                  onClick={handleProcess}
                  className="flex-1 py-4 bg-brand hover:bg-brand-dark text-white rounded-2xl font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-brand/10 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <span>Simpan & Proses</span>}
                </button>
              </div>
            </motion.div>
          </div>
        )}

      {/* Confirm Modal — mark processing -> transferred */}
        {confirmModal.isOpen && confirmModal.settlement && (
          <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-[var(--shadow-strong)] space-y-6 border border-stone-warm/50"
            >
              <div className="space-y-2">
                <h3 className="text-xl font-heading font-extrabold text-ink tracking-tight">Konfirmasi Transfer Selesai</h3>
                <p className="text-sm font-medium text-ink-3 leading-relaxed">
                  Menandai transfer akan mengirimkan notifikasi kepada <strong>{confirmModal.settlement.seller?.name}</strong> bahwa dana telah diterima di rekeningnya.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModal({ isOpen: false, settlement: null })}
                  className="flex-1 py-4 bg-stone-warm hover:bg-stone-warm text-ink-2 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all duration-200"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmTransfer}
                  className="flex-1 py-4 bg-success hover:brightness-90 text-white rounded-2xl font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <span>Ya, Sudah Diterima</span>}
                </button>
              </div>
            </motion.div>
          </div>
        )}
    </div>
  );
}
