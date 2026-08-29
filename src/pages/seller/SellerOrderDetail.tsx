import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Loader2, MessageSquare, Send, Upload, AlertTriangle,
  CheckCircle2, Clock, RotateCcw, FileText,
} from 'lucide-react';
import { orderService, type LegacyOrder } from '../../services/order.service';
import { chatService } from '../../services/chat.service';
import { toast } from '../../components/ui/Toast';

function StatusBadge({ status }: { status: string }) {
  const s = String(status).toLowerCase();
  const styles: Record<string, string> = {
    pending: 'bg-accent-light text-accent-dark',
    paid: 'bg-brand-light text-brand',
    completed: 'bg-surface-2 text-ink-2 border border-stone-warm',
    cancelled: 'bg-red-50 text-red-600',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider ${styles[s] || 'bg-surface-2 text-ink-3'}`}>
      {status}
    </span>
  );
}

export default function SellerOrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [order, setOrder] = useState<LegacyOrder | null>(null);

  const [note, setNote] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sedangMemulai, setSedangMemulai] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      const orders = await orderService.getOrders();
      const found = orders.find((o) => String(o.id) === String(orderId));
      setOrder(found || null);
    } catch {
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { void load(); }, [orderId]);

  const handleStartWork = async () => {
    if (!order || sedangMemulai) return;
    setSedangMemulai(true);
    setError(null);
    try {
      await orderService.startWork(order.id);
      await load();
      toast.success('Pesanan ditandai sedang dikerjakan.');
    } catch (err: any) {
      const pesan = typeof err?.message === 'string' ? err.message : 'Gagal menandai pesanan sedang dikerjakan.';
      setError(pesan);
      toast.error(pesan);
    } finally {
      setSedangMemulai(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setError(null);
    try {
      const res = await chatService.uploadFile(file);
      setFileUrl(res.url);
      setFileName(res.name);
    } catch {
      setError('Gagal mengunggah file.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmitDelivery = async () => {
    if (!order || !note.trim()) {
      setError('Tuliskan catatan hasil pekerjaan terlebih dahulu.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const updated = await orderService.deliver(order.id, note.trim(), fileUrl || undefined);
      setOrder(updated);
      setNote('');
      setFileUrl('');
      setFileName('');
      toast.success('Status pesanan berhasil diperbarui.');
    } catch (err: any) {
      setError(err?.message || 'Gagal mengirim hasil pekerjaan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-surface min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-12 flex items-center justify-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-brand" />
          <p className="text-ink-3">Memuat detail pesanan...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-surface min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="card p-6 text-center">
            <p className="text-ink font-semibold mb-2">Pesanan tidak ditemukan</p>
            <button className="btn-secondary inline-flex items-center gap-2" onClick={() => navigate('/seller/dashboard')}>
              <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Pengerjaan ditandai mulai lebih dulu agar Buyer bisa membedakan pesanan yang
  // belum disentuh dari yang sedang berjalan.
  const belumDimulai = order.status === 'paid' && order.escrowStatus === 'held' && order.workStage === 'not_started';
  const canDeliver = order.status === 'paid' && order.workStage !== 'delivered' && order.workStage !== 'not_started';
  const isRedelivery = order.workStage === 'revision_requested';
  const isCompleted = order.status === 'completed';

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/seller/dashboard')} className="p-2 rounded-xl hover:bg-surface-2 transition-colors" aria-label="Kembali">
              <ArrowLeft className="h-5 w-5 text-ink-3" />
            </button>
            <div>
              <h1 className="text-headline text-ink">Detail Pesanan</h1>
              <p className="text-sm text-ink-3 mt-1">{order.orderCode ?? `#${order.id}`}</p>
            </div>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-light border border-brand/20 flex items-center justify-center shrink-0 overflow-hidden">
                {order.thumbnail ? (
                  <img src={order.thumbnail} alt="" loading="lazy" className="w-full h-full object-cover" />
                ) : (
                  <MessageSquare className="h-6 w-6 text-brand" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-ink font-semibold text-base truncate">{order.serviceTitle}</p>
                <p className="text-xs text-ink-3 mt-1">
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString('id-ID') : 'Tanggal tidak tersedia'}
                </p>
              </div>
            </div>

            <div className="h-px bg-stone-warm" />

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-ink-3">Total</span>
                <span className="font-semibold text-ink">Rp {Number(order.price ?? 0).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-3">Buyer</span>
                <span className="font-semibold text-ink truncate">{order.buyer?.name ?? 'Buyer'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-3">Revisi</span>
                <span className="font-semibold text-ink">
                  {order.revisionCount ?? 0}{order.revisionLimit != null ? ` / ${order.revisionLimit}` : ''}
                </span>
              </div>
            </div>

            <div className="h-px bg-stone-warm" />

            <Link
              to={`/chat/${order.buyerId}`}
              className="btn-secondary w-full justify-center text-sm py-3 inline-flex items-center gap-2"
            >
              <MessageSquare className="h-4 w-4" /> Chat dengan Buyer
            </Link>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="font-heading font-bold text-ink">Progres Pekerjaan</h2>

            {order.status !== 'paid' ? (
              <div className="flex items-center gap-3 text-sm text-ink-3">
                <Clock className="h-5 w-5 text-ink-4" />
                <p>Menunggu pembayaran buyer sebelum pekerjaan dapat dikirim.</p>
              </div>
            ) : (
              <>
                {order.workStage === 'revision_requested' && order.revisionNote && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-3">
                    <RotateCcw className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-amber-800">Buyer meminta revisi</p>
                      <p className="text-xs text-amber-700 mt-0.5">{order.revisionNote}</p>
                    </div>
                  </div>
                )}

                {order.workStage === 'delivered' && (
                  <div className="p-4 bg-success/10 border border-success/30 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-success" />
                      <p className="text-sm font-bold text-ink">Hasil pekerjaan terkirim, menunggu tinjauan buyer.</p>
                    </div>
                    {order.deliveryNote && <p className="text-xs text-ink-3">{order.deliveryNote}</p>}
                    {order.deliveryFile && (
                      <a href={order.deliveryFile} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
                        <FileText className="h-3.5 w-3.5" /> Lihat file terkirim
                      </a>
                    )}
                  </div>
                )}

                {isCompleted && (
                  <div className="flex items-center gap-3 text-sm text-success">
                    <CheckCircle2 className="h-5 w-5" />
                    <p>Pesanan selesai. Dana telah dicairkan ke saldo Anda.</p>
                  </div>
                )}

                {belumDimulai && (
                  <div className="p-4 bg-brand/5 border border-brand/20 rounded-2xl space-y-3">
                    <p className="text-sm font-semibold text-ink">Pesanan siap dikerjakan</p>
                    <p className="text-xs text-ink-3">
                      Tandai pesanan ini sedang dikerjakan agar Buyer dapat memantau perkembangannya.
                    </p>
                    <button
                      onClick={handleStartWork}
                      disabled={sedangMemulai}
                      className="px-5 py-3 bg-brand hover:bg-brand-dark text-white rounded-2xl font-extrabold text-xs uppercase tracking-wide transition-all active:scale-95 disabled:opacity-60"
                    >
                      {sedangMemulai ? 'Memproses...' : 'Mulai Kerjakan'}
                    </button>
                  </div>
                )}

                {canDeliver && (
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-ink">
                      {isRedelivery ? 'Kirim Ulang Hasil Revisi' : 'Kirim Hasil Pekerjaan'}
                    </p>

                    {error && (
                      <div className="bg-red-50 text-red-700 border border-red-100 rounded-xl px-4 py-3 text-sm flex gap-2">
                        <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" /> {error}
                      </div>
                    )}

                    <textarea
                      className="w-full bg-white border border-stone-warm rounded-xl px-4 py-3 text-sm outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/15 min-h-[100px]"
                      placeholder="Tuliskan catatan hasil pekerjaan untuk buyer..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />

                    <label className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-dashed border-stone-warm rounded-xl cursor-pointer hover:bg-stone-warm transition-colors text-sm text-ink-3">
                      <Upload className="h-4 w-4" />
                      {isUploading ? 'Mengunggah...' : fileName || 'Lampirkan file (opsional)'}
                      <input type="file" className="hidden" onChange={handleFileChange} disabled={isUploading} />
                    </label>

                    <button
                      disabled={isSubmitting || isUploading || !note.trim()}
                      onClick={handleSubmitDelivery}
                      className="btn-primary w-full justify-center text-sm py-3 inline-flex items-center gap-2 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      {isSubmitting ? 'Mengirim...' : isRedelivery ? 'Kirim Ulang Hasil' : 'Kirim Hasil Pekerjaan'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
