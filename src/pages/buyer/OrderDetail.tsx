import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { CheckCircle2, Star, Loader2, ArrowLeft, MessageSquare } from 'lucide-react';
import { useApp } from '../../App';
import { orderService } from '../../services/order.service';
import { client } from '../../api/client';
import type { Review } from '../../types/review';
import { toast } from '../../components/ui/Toast';

type OrderDetails = any;

type ConfirmStatus = 'completed';

type ReviewFormState = {
  rating: number;
  comment: string;
};

function StatusBadge({ status }: { status: string }) {
  const s = String(status).toLowerCase();
  const styles: Record<string, string> = {
    pending: 'bg-accent-light text-accent-dark',
    paid: 'bg-brand-light text-brand',
    process: 'bg-success/10 text-success',
    processing: 'bg-success/10 text-success',
    in_progress: 'bg-success/10 text-success',
    accepted: 'bg-success/10 text-success',
    done: 'bg-surface-2 text-ink-2 border border-stone-warm',
    completed: 'bg-surface-2 text-ink-2 border border-stone-warm',
    cancelled: 'bg-red-50 text-red-600',
    revision: 'bg-surface-2 text-ink-2 border border-stone-warm',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
        styles[s] || 'bg-surface-2 text-ink-3'
      }`}
    >
      {status}
    </span>
  );
}

function formatMoneyID(v: any) {
  const n = Number(v ?? 0);
  return `Rp ${n.toLocaleString('id-ID')}`;
}

type ConfirmState = {
  buyer_confirmed?: boolean;
  buyer_confirmed_at?: string | null;
  seller_confirmed?: boolean;
  seller_confirmed_at?: string | null;
  both_confirmed?: boolean;
  confirmed_at?: string | null;
};

export default function OrderDetail() {
  const { user } = useApp();
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [order, setOrder] = useState<OrderDetails | null>(null);

  const [confirming, setConfirming] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const [review, setReview] = useState<ReviewFormState>({ rating: 5, comment: '' });

  const canShowConfirmButton = useMemo(() => {
    const st = String(order?.status || '').toLowerCase();
    const buyerConfirmed = Boolean(confirmState?.buyer_confirmed);
    return Boolean(order && st === 'completed' && !buyerConfirmed);
  }, [order, confirmState]);

  // Since GET /orders does not include "already reviewed" flags,
  // we show the form only after user successfully reaches POST /reviews.
  // However BAB IV expects a form displayed when order is completed and not yet reviewed.
  // We follow backend idempotency: if review exists, backend returns 409.
  // To keep UX aligned, we optimistically show the form for completed orders
  // and disable/hide after first 409.
  const showReviewForm = useMemo(() => {
    const st = String(order?.status || '').toLowerCase();
    // Review hanya setelah buyer mengonfirmasi (sesuai permintaan)
    return Boolean(order && st === 'completed' && confirmState?.buyer_confirmed);
  }, [order, confirmState]);

  const [reviewAlreadySubmitted, setReviewAlreadySubmitted] = useState(false);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const orders = await orderService.getOrders();
        const found = orders.find((o: any) => String(o.id) === String(orderId));
        setOrder(found || null);

        if (found?.id) {
          // ambil status konfirmasi buyer/seller
          try {
            const res = await client.get(`/orders/${found.id}/confirmation-status`);
            setConfirmState(res.data?.data ?? null);
          } catch {
            setConfirmState(null);
          }
        } else {
          setConfirmState(null);
        }
      } catch {
        setOrder(null);
        setConfirmState(null);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [orderId]);

  const handleConfirmCompletion = async () => {
    if (!order?.id) return;

    setConfirming(true);
    setReviewError(null);

    try {
      // Backend: POST /orders/{id}/confirm (syarat orders.status=completed).
      // Wajib lewat client terkonfigurasi agar header X-XSRF-TOKEN ikut terkirim,
      // kalau tidak Laravel menolak dengan 419.
      await client.post(`/orders/${order.id}/confirm`);

      // Refresh confirm state + order
      try {
        const freshRes = await client.get(`/orders/${order.id}/confirmation-status`);
        setConfirmState(freshRes.data?.data ?? null);
      } catch {
        /* biarkan state lama bila gagal menyegarkan */
      }

      const orders = await orderService.getOrders();
      const found = orders.find((o: any) => String(o.id) === String(order.id));
      setOrder(found || order);
    } catch (e: any) {
      setReviewError(e?.message || 'Gagal konfirmasi penyelesaian.');
    } finally {
      setConfirming(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order?.id) return;
    if (reviewAlreadySubmitted) return;

    setReviewSubmitting(true);
    setReviewError(null);

    try {
      const payload = {
        rating: review.rating,
        comment: review.comment,
      };

      try {
        await client.post('/reviews', {
          ...payload,
          order_id: order.id,
          service_id: order.serviceId || order.service_id,
        });
      } catch (err: any) {
        if (err?.response?.status === 409) {
          // idempotent unique (order_id,buyer_id)
          setReviewAlreadySubmitted(true);
          setReviewError(null);
          return;
        }
        throw err;
      }

      // Success: hide form
      setReviewAlreadySubmitted(true);
      toast.success('Terima kasih atas ulasan yang diberikan.');

      const orders = await orderService.getOrders();
      const found = orders.find((o: any) => String(o.id) === String(order.id));
      setOrder(found || order);
    } catch (e: any) {
      setReviewError(e?.message || 'Gagal mengirim review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-surface min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center justify-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-brand" />
            <p className="text-ink-3">Memuat detail pesanan...</p>
          </div>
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
            <button
              className="btn-secondary inline-flex items-center gap-2"
              onClick={() => navigate('/buyer')}
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const orderStatusLower = String(order.status || '').toLowerCase();

  const showConfirmButton = canShowConfirmButton;

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/buyer')}
              className="p-2 rounded-xl hover:bg-surface-2 transition-colors"
              aria-label="Kembali"
            >
              <ArrowLeft className="h-5 w-5 text-ink-3" />
            </button>
            <div>
              <h1 className="text-headline text-ink">Detail Pesanan</h1>
              <p className="text-sm text-ink-3 mt-1">{order.orderCode ? String(order.orderCode) : `#${order.id}`}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-light border border-brand/20 flex items-center justify-center shrink-0 overflow-hidden">
                {order.thumbnail ? (
                  <img src={order.thumbnail} alt="" className="w-full h-full object-cover" />
                ) : (
                  <MessageSquare className="h-6 w-6 text-brand" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-ink font-semibold text-base truncate">{order.serviceTitle || order.service?.title || 'Jasa'}</p>
                <p className="text-xs text-ink-3 mt-1">
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString('id-ID') : 'Tanggal tidak tersedia'}
                </p>
              </div>
            </div>

            <div className="h-px bg-stone-warm" />

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-ink-3">Total</span>
                <span className="font-semibold text-ink">Rp {Number(order.price || order.totalPrice || 0).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-3">Buyer</span>
                <span className="font-semibold text-ink truncate">{order.buyer?.name || 'Buyer'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-3">Seller</span>
                <span className="font-semibold text-ink truncate">{order.seller?.name || 'Seller'}</span>
              </div>
            </div>

            <div className="h-px bg-stone-warm" />

            <div className="flex items-center gap-3 text-sm">
              <CheckCircle2 className={`h-5 w-5 ${orderStatusLower === 'completed' || orderStatusLower === 'done' ? 'text-success' : 'text-ink-4'}`} />
              <p className="text-ink-3">
                {orderStatusLower === 'completed' || orderStatusLower === 'done'
                  ? 'Pesanan telah selesai. Lanjutkan konfirmasi dan review.'
                  : 'Pesanan sedang diproses.'}
              </p>
            </div>

            <div className="h-px bg-stone-warm" />

            <Link
              to={`/chat/${order.sellerId}`}
              className="btn-secondary w-full justify-center text-sm py-3 inline-flex items-center gap-2"
            >
              <MessageSquare className="h-4 w-4" /> Chat dengan Seller
            </Link>
          </div>

            <div className="card p-6 space-y-4">
              <h2 className="font-heading font-bold text-ink">Timeline Pesanan</h2>

              {/**
               * Linimasa dibaca dari work_stage dan escrow_status — kolom yang benar-benar
               * berubah sepanjang transaksi. Versi sebelumnya memeriksa order.status untuk
               * nilai "processing"/"accepted" yang tidak pernah ada pada enum, sehingga tahap
               * pengerjaan dan konfirmasi tidak pernah menyala sekalipun hasil sudah dikirim.
               */}
              {(() => {
                const st = String(order.status || '').toLowerCase();
                const tahap = String(order.workStage || 'not_started');
                const escrow = String(order.escrowStatus || '');
                const buyerConfirmed = Boolean(confirmState?.buyer_confirmed);

                const sudahBayar = escrow === 'held' || escrow === 'released' || st === 'paid' || st === 'completed';
                const sudahMulai = ['in_progress', 'delivered', 'revision_requested'].includes(tahap);
                const sudahKirim = tahap === 'delivered';
                const sudahSelesai = st === 'completed' || escrow === 'released' || buyerConfirmed;

                const tanggal = (nilai?: string | null) =>
                  nilai
                    ? new Date(nilai).toLocaleString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })
                    : undefined;

                const steps = [
                  { label: 'Pesanan Dibuat', done: true, waktu: tanggal(order.createdAt) },
                  { label: 'Pembayaran Diterima, Dana Diamankan di Escrow', done: sudahBayar },
                  {
                    label: tahap === 'revision_requested' ? 'Seller Mengerjakan Revisi' : 'Seller Mengerjakan',
                    done: sudahMulai,
                    waktu: tanggal(order.startedAt),
                    catatan: !sudahMulai && sudahBayar ? 'Menunggu Seller memulai pengerjaan.' : undefined,
                  },
                  {
                    label: 'Hasil Pekerjaan Dikirim',
                    done: sudahKirim,
                    waktu: tanggal(order.deliveredAt),
                    catatan: sudahMulai && !sudahKirim ? 'Sedang dikerjakan oleh Seller.' : undefined,
                  },
                  { label: 'Pesanan Selesai, Dana Diteruskan ke Seller', done: sudahSelesai },
                ];

                return (
                  <div className="space-y-3">
                    {steps.map((s, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="mt-0.5">
                          <div
                            className={
                              s.done
                                ? 'w-8 h-8 rounded-full bg-success/10 border border-success/30 flex items-center justify-center'
                                : 'w-8 h-8 rounded-full bg-stone-50 border border-stone-warm flex items-center justify-center'
                            }
                          >
                            {s.done ? (
                              <CheckCircle2 className="h-4 w-4 text-success" />
                            ) : (
                              <span className="h-2 w-2 rounded-full bg-stone-warm inline-block" />
                            )}
                          </div>
                        </div>
                        <div>
                          <p className={`text-sm font-semibold ${s.done ? 'text-ink' : 'text-ink-4'}`}>{s.label}</p>
                          {s.done && s.waktu && (
                            <p className="text-xs text-ink-3 mt-0.5">{s.waktu}</p>
                          )}
                          {s.catatan && (
                            <p className="text-xs text-ink-4 mt-0.5">{s.catatan}</p>
                          )}
                          {idx === 4 && !s.done && sudahKirim && (
                            <p className="text-xs text-ink-4 mt-0.5">
                              Tinjau hasil pekerjaan, lalu konfirmasikan penyelesaian pesanan.
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              <div className="h-px bg-stone-warm" />

              {showConfirmButton ? (
              <div className="space-y-3">
                <p className="text-sm text-ink-3">
                  Periksa hasil pekerjaan terlebih dahulu. Setelah kamu konfirmasi, dana akan diteruskan ke Seller dan
                  kamu bisa memberi ulasan.
                </p>
                {reviewError && (
                  <div className="bg-red-50 text-red-700 border border-red-100 rounded-xl px-4 py-3 text-sm">
                    {reviewError}
                  </div>
                )}
                <button
                  disabled={confirming}
                  onClick={handleConfirmCompletion}
                  className="btn-primary w-full justify-center text-sm py-3"
                >
                  {confirming ? 'Konfirmasi...' : 'Konfirmasi Penyelesaian'}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-ink">Konfirmasi Pekerjaan Selesai</p>
                <p className="text-xs text-ink-3">
                  {confirmState?.buyer_confirmed
                    ? 'Kamu sudah mengonfirmasi pesanan ini.'
                    : 'Konfirmasi dapat dilakukan setelah Seller mengirimkan hasil pekerjaan.'}
                </p>
              </div>
            )}

            <div className="h-px bg-stone-warm" />

            {showReviewForm && !reviewAlreadySubmitted ? (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <h3 className="font-heading font-bold text-ink">Form Review</h3>
                <p className="text-xs text-ink-3">
                  Beri rating dan komentar untuk pesanan ini. Ulasan hanya dapat dikirim satu kali.
                </p>

                {reviewError && (
                  <div className="bg-red-50 text-red-700 border border-red-100 rounded-xl px-4 py-3 text-sm">
                    {reviewError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs text-ink-4 font-semibold">Rating</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        onClick={() => setReview((r) => ({ ...r, rating: n }))}
                        className="p-1 rounded-lg hover:bg-surface-2 transition-colors"
                        aria-label={`Set rating ${n}`}
                      >
                        <Star
                          className={`h-5 w-5 ${n <= review.rating ? 'text-accent-dark fill-accent-dark' : 'text-ink-4'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-ink-4 font-semibold">Komentar</label>
                  <textarea
                    className="w-full bg-white border border-stone-warm rounded-xl px-4 py-3 text-sm outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/15 min-h-[110px]"
                    value={review.comment}
                    onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))}
                    placeholder="Tulis pengalaman kamu...
"
                    required
                  />
                </div>

                <button
                  disabled={reviewSubmitting}
                  type="submit"
                  className="btn-secondary w-full justify-center text-sm py-3"
                >
                  {reviewSubmitting ? 'Mengirim...' : 'Kirim Review'}
                </button>
              </form>
            ) : (
              <div className="space-y-2">
                <h3 className="font-heading font-bold text-ink">Form Review</h3>
                <p className="text-xs text-ink-3">
                  {reviewAlreadySubmitted
                    ? 'Ulasan kamu sudah tersimpan. Terima kasih!'
                    : 'Ulasan dapat diberikan setelah kamu mengonfirmasi penyelesaian pesanan.'}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-ink-4">
          <Link to="/buyer" className="hover:text-brand transition-colors">&larr; Kembali</Link>
        </div>
      </div>
    </div>
  );
}

