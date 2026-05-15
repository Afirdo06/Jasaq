import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingBag, CreditCard, ShieldCheck, CheckCircle2, ChevronRight, AlertCircle, Info } from 'lucide-react';
import { SERVICES } from '../../lib/mockData';
import { clsx } from 'clsx';
import { motion } from 'motion/react';

export default function Checkout() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const service = SERVICES.find(s => s.id === serviceId);
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!service) return <div className="p-20 text-center">Jasa tidak ditemukan</div>;

  const platformFee = service.price * 0.05;
  const total = service.price + platformFee;

  const handlePay = () => {
    if (!notes.trim()) return alert('Mohon tuliskan kebutuhan Anda.');
    setIsProcessing(true);
    // Simulate payment flow
    setTimeout(() => {
      const orders = JSON.parse(localStorage.getItem('jasaq_orders') || '[]');
      const newOrder = {
        id: `ORD-${Date.now()}`,
        serviceId: service.id,
        serviceTitle: service.title,
        price: total,
        status: 'process',
        thumbnail: service.thumbnail,
        buyerId: 'buyer-user',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('jasaq_orders', JSON.stringify([newOrder, ...orders]));

      setIsProcessing(false);
      setIsSuccess(true);
      // Wait bit then navigate
      setTimeout(() => navigate('/buyer/dashboard'), 2000);
    }, 2000);
  };

  if (isSuccess) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-6"
        >
          <div className="w-24 h-24 bg-brand rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-brand/20">
            <CheckCircle2 className="h-12 w-12 text-white" />
          </div>
          <h1 className="text-4xl font-heading font-black text-slate-900">Pembayaran Berhasil!</h1>
          <p className="text-slate-500 max-w-sm mx-auto">
            Terima kasih! Pesanan Anda telah dibuat dan penjual akan segera memproses kebutuhan Anda.
          </p>
          <div className="animate-pulse text-brand font-bold">Mengalihkan ke Dashboard...</div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-64px)] py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Main Content */}
          <div className="flex-1 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
               <h2 className="text-2xl font-heading font-black text-slate-900 mb-8 flex items-center gap-3">
                 <ShoppingBag className="h-6 w-6 text-brand" /> Konfirmasi Pesanan
               </h2>
               
               <div className="flex flex-col md:flex-row gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-full md:w-48 aspect-video rounded-xl overflow-hidden shrink-0">
                    <img src={service.thumbnail} alt={service.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <h3 className="font-heading font-bold text-slate-900 text-lg leading-tight">{service.title}</h3>
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                        <span className="bg-white px-2 py-1 rounded border border-slate-200">Estimasi: {service.deliveryTime} Hari</span>
                        <span className="bg-white px-2 py-1 rounded border border-slate-200">Revisi: {service.revision}x</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-heading font-black text-brand">Rp {service.price.toLocaleString('id-ID')}</p>
                  </div>
               </div>

               <div className="mt-10 space-y-6">
                 <div className="space-y-3">
                    <label className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                      Kebutuhan Khusus <span className="text-red-500">*</span>
                    </label>
                    <textarea 
                      required
                      rows={5}
                      placeholder="Jelaskan kebutuhan Anda secara detail agar penjual lebih mudah memproses pesanan..."
                      className="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand focus:border-transparent transition-all outline-none text-sm"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    ></textarea>
                    <p className="text-[10px] text-slate-400 font-medium italic">Sertakan link referensi atau instruksi khusus jika ada.</p>
                 </div>
               </div>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <h3 className="font-heading font-bold text-slate-900 mb-6 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-brand" /> Metode Pembayaran
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { name: 'Midtrans Snap', desc: 'Auto Confirmation', active: true },
                ].map((p, i) => (
                  <div key={i} className={clsx(
                    "p-4 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden",
                    p.active ? "border-brand bg-brand/5" : "border-slate-100 hover:border-slate-200"
                  )}>
                    <p className="font-bold text-sm text-slate-900">{p.name}</p>
                    <p className="text-[10px] text-slate-500">{p.desc}</p>
                    {p.active && <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-brand" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Checkout Summary */}
          <div className="lg:w-96">
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 sticky top-24 space-y-8">
              <h3 className="font-heading font-black text-slate-900">Ringkasan Pembayaran</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Harga Jasa</span>
                  <span className="font-bold text-slate-900">Rp {service.price.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    Biaya Platform (5%) <Info className="h-3 w-3" />
                  </div>
                  <span className="font-bold text-slate-900">Rp {platformFee.toLocaleString('id-ID')}</span>
                </div>
                <div className="pt-4 border-t border-slate-100 flex justify-between">
                  <span className="font-heading font-bold text-slate-900">Total Pembayaran</span>
                  <span className="text-2xl font-heading font-black text-brand">Rp {total.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                 <div className="flex items-center gap-3 text-emerald-600">
                    <ShieldCheck className="h-5 w-5 shrink-0" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Aman & Terpercaya</span>
                 </div>
                 <p className="text-[10px] text-slate-500 leading-normal">
                   JASAQ menjamin keamanan dana Anda. Pembayaran hanya akan diteruskan ke penjual setelah Anda mengonfirmasi hasil pekerjaan.
                 </p>
              </div>

              <button 
                onClick={handlePay}
                disabled={isProcessing || !notes.trim()}
                className="w-full bg-brand hover:bg-brand-dark text-white py-4 rounded-2xl font-black text-lg shadow-lg shadow-brand/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? 'Memproses...' : 'Buat Pesanan & Bayar'} <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
