import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, CreditCard, ShieldCheck, CheckCircle2, ChevronRight, AlertCircle, Info, Loader } from 'lucide-react';

import { clsx } from 'clsx';
import { motion } from 'motion/react';
import { orderService } from '../../services/order.service';
import { paymentService } from '../../services/payment.service';


export default function Checkout() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState<any | null>(null);
  const [isLoadingService, setIsLoadingService] = useState(true);
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<number | null>(null);

  useEffect(() => {
    if (serviceId) {
      import('../../api/service.api').then(({ serviceApi }) => {
        serviceApi.fetchById(serviceId)
          .then(s => { setService(s); setIsLoadingService(false); })
          .catch(() => { setService(null); setIsLoadingService(false); });
      });
    }
  }, [serviceId]);

  const handlePay = async () => {
    try {
      setIsProcessing(true);
      setError(null);

      // Step 1: Create order
      const order = await orderService.createOrder(service.id || serviceId!, notes);
      const orderId = parseInt(order.id);
      setOrderId(orderId);

      // Step 2: Get Snap Token from backend
      const transactionResponse = await paymentService.createTransaction(orderId);
      
      if (!transactionResponse.data?.snap_token) {
        throw new Error('Gagal mendapatkan payment token');
      }

      // Step 3: Show Midtrans Snap modal
      const snapToken = transactionResponse.data.snap_token;
      
      // Midtrans Snap (runtime global) - avoid TS ambient decl inside function
      if ((window as any).snap) {

        window.snap.pay(snapToken, {
          onSuccess: function (result: any) {
            setIsProcessing(false);
            setIsSuccess(true);
            setTimeout(() => navigate('/buyer/dashboard'), 2000);
          },
          onPending: function (result: any) {
            setIsProcessing(false);
            setIsSuccess(true);
            setTimeout(() => navigate('/buyer/dashboard'), 2000);
          },
          onError: function (result: any) {
            console.error('Payment error:', result);
            setIsProcessing(false);
            setError('Pembayaran gagal atau dibatalkan. Silakan coba lagi.');
          },
          onClose: function () {
            setIsProcessing(false);
          }
        });
      } else {
        throw new Error('Midtrans Snap tidak tersedia');
      }
    } catch (error: any) {
      setIsProcessing(false);
      setError(error.message || 'Terjadi kesalahan saat memproses pembayaran.');
      console.error('Payment error:', error);
    }
  };

  // Loading skeleton
  if (isLoadingService) {
    return (
      <div className="bg-surface min-h-[calc(100vh-64px)] py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="flex-1 space-y-6">
              <div className="h-12 w-48 rounded-xl bg-stone-warm/40 animate-pulse" />
              <div className="h-52 rounded-2xl bg-stone-warm/40 animate-pulse" />
              <div className="h-40 rounded-2xl bg-stone-warm/40 animate-pulse" />
            </div>
            <div className="lg:w-96 h-80 rounded-2xl bg-stone-warm/40 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="bg-surface min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="text-center py-20">
          <p className="text-sm text-ink-3">Jasa tidak ditemukan.</p>
        </div>
      </div>
    );
  }


  if (isSuccess) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-4 bg-surface">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-6"
        >
          <div className="w-24 h-24 bg-brand rounded-full flex items-center justify-center mx-auto shadow-[0_8px_32px_rgba(79,70,229,0.3)]">
            <CheckCircle2 className="h-12 w-12 text-white" />
          </div>
          <h1 className="text-4xl font-heading font-extrabold text-ink">Pembayaran Berhasil!</h1>
          <p className="text-ink-3 max-w-sm mx-auto text-sm leading-relaxed">
            Terima kasih! Pesanan kamu telah dibuat dan penjual akan segera memproses kebutuhanmu.
          </p>
          <div className="flex items-center justify-center gap-2 text-brand font-semibold text-sm">
            <div className="h-3 w-3 border-2 border-brand/30 border-t-brand rounded-full animate-spin" />
            Mengalihkan ke Dashboard...
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-12">

          {/* Main Content */}
          <div className="flex-1 space-y-6">

            {/* Order Confirmation */}
            <div className="card p-8">
              <h2 className="text-xl font-heading font-extrabold text-ink mb-6 flex items-center gap-3">
                <ShoppingBag className="h-5 w-5 text-brand" /> Konfirmasi Pesanan
              </h2>
               
              <div className={clsx(
                'flex flex-col md:flex-row gap-6 p-5 bg-surface rounded-2xl border border-stone-warm'
              )}>
                <div className="w-full md:w-48 aspect-video rounded-xl overflow-hidden shrink-0 bg-surface-2">
                  {service.thumbnail && (
                    <img src={service.thumbnail} alt={service.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 space-y-3">
                  <h3 className="font-heading font-bold text-ink text-lg leading-tight">{service.title}</h3>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="badge-neutral text-xs">Estimasi: {service.deliveryTime} Hari</span>
                    <span className="badge-neutral text-xs">Revisi: {service.revision}x</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-heading font-extrabold text-brand">
                    Rp {Number(service.price).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-ink flex items-center gap-1.5">
                    Kebutuhan Khusus <span className="text-danger">*</span>
                  </label>
                  <textarea 
                    required
                    rows={5}
                    placeholder="Jelaskan kebutuhan kamu secara detail agar penjual lebih mudah memproses pesanan..."
                    className="input-field resize-none"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                  <p className="text-[11px] text-ink-4">Sertakan link referensi atau instruksi khusus jika ada.</p>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="card p-8">
              <h3 className="font-heading font-bold text-ink mb-5 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-brand" /> Metode Pembayaran
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { name: 'Midtrans Snap', desc: 'Auto Confirmation', active: true },
                ].map((p, i) => (
                  <div key={i} className={clsx(
                    'p-4 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden',
                    p.active ? 'border-brand bg-brand-light/50' : 'border-stone-warm hover:border-stone-warm/80'
                  )}>
                    <p className="font-semibold text-sm text-ink">{p.name}</p>
                    <p className="text-[11px] text-ink-4 mt-0.5">{p.desc}</p>
                    {p.active && <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-brand" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Checkout Summary */}
          <div className="lg:w-96">
            <div className="card p-8 sticky top-24 space-y-6 shadow-[var(--shadow-strong)]">
              <h3 className="font-heading font-extrabold text-ink">Ringkasan Pembayaran</h3>
              
              {/* Rincian harus sama persis dengan jumlah yang ditagihkan Midtrans.
                  Sebelumnya baris "Biaya Platform (5%)" ikut dijumlahkan ke total,
                  padahal backend hanya menagih harga jasa, sehingga angka yang
                  dilihat pembeli berbeda dari yang benar-benar dibayar. */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-ink-3">Harga Jasa</span>
                  <span className="font-semibold text-ink">Rp {Number(service.price).toLocaleString('id-ID')}</span>
                </div>
                <div className="pt-4 border-t border-stone-warm flex justify-between">
                  <span className="font-heading font-bold text-ink">Total Pembayaran</span>
                  <span className="text-2xl font-heading font-extrabold text-brand">
                    Rp {Number(service.price).toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex items-start gap-2 pt-1">
                  <Info className="h-3.5 w-3.5 text-ink-4 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-ink-4 leading-relaxed">
                    Dana ditahan sistem dan baru diteruskan ke Seller setelah kamu
                    mengonfirmasi hasil pekerjaan.
                  </p>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 p-4 rounded-2xl border border-red-200 space-y-2">
                  <div className="flex items-center gap-2 text-red-600">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-semibold uppercase">Terjadi Error</span>
                  </div>
                  <p className="text-xs text-red-600">{error}</p>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-brand-light border border-brand/15 space-y-2">
                <div className="flex items-center gap-2.5 text-brand">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-semibold uppercase tracking-wide">Aman & Terpercaya</span>
                </div>
                <p className="text-[11px] text-ink-2 leading-relaxed">
                  JASAQ menjamin keamanan dana kamu. Pembayaran hanya diteruskan ke penjual setelah kamu mengonfirmasi hasil pekerjaan.
                </p>
              </div>

              <button 
                onClick={handlePay}
                disabled={isProcessing || !notes.trim()}
                className="btn-primary w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <Loader className="h-5 w-5 animate-spin" /> Memproses...
                  </>
                ) : (
                  <>
                    Buat Pesanan &amp; Bayar <ChevronRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
