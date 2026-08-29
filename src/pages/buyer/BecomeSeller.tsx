import { useState, FormEvent, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Rocket, ShieldCheck, Star, ArrowLeft, Send,
  CheckCircle2, User, Link as LinkIcon, FileText,
  Camera, Fingerprint, CreditCard as CardIcon, Upload,
  Clock, AlertTriangle, XCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { useApp } from '../../App';
import { toast } from '../../components/ui/Toast';
import { verificationApi } from '../../api/verification.api';
import type { SellerVerification } from '../../api/verification.api';

export default function BecomeSeller() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existing, setExisting] = useState<SellerVerification | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    full_name: user?.name || '',
    identity_number: '',
    phone: '',
    address: '',
    bank_name: '',
    bank_account_number: '',
  });

  const [files, setFiles] = useState({
    identity_document: null as File | null,
    selfie_with_id: null as File | null,
    bank_passbook: null as File | null,
  });

  const [previews, setPreviews] = useState({
    identity_document: '',
    selfie_with_id: '',
    bank_passbook: '',
  });

  // Check existing application
  useEffect(() => {
    verificationApi.myStatus()
      .then(data => setExisting(data))
      .catch(() => setExisting(null))
      .finally(() => setCheckingStatus(false));
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'identity_document' | 'selfie_with_id' | 'bank_passbook') => {
    const file = e.target.files?.[0] || null;
    setFiles(prev => ({ ...prev, [field]: file }));
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviews(prev => ({ ...prev, [field]: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!files.identity_document || !files.selfie_with_id || !files.bank_passbook) {
      setError('Harap upload dokumen identitas, foto selfie, dan foto buku tabungan.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      await verificationApi.apply({
        full_name: formData.full_name,
        identity_number: formData.identity_number,
        phone: formData.phone,
        address: formData.address,
        bank_name: formData.bank_name,
        bank_account_number: formData.bank_account_number,
        bank_passbook: files.bank_passbook,
        identity_document: files.identity_document,
        selfie_with_id: files.selfie_with_id,
      });
      toast.success('Pengajuan seller berhasil dikirim.');
      setSuccess(true);
    } catch (err: any) {
      // Laravel validation usually returns 422 with payload like:
      // { message: '...', errors: { field: ['...'] } }
      // We parse it so the user sees the exact failing field.
      const responseData = err?.response?.data;
      const message = responseData?.message;
      const errors = responseData?.errors;

      const normalizedMessage =
        typeof message === 'string' ? message :
        // Laravel sometimes returns { message: { ... } } or other shapes
        // so convert safely to a string.
        message != null ? JSON.stringify(message) : undefined;


      const firstError = (field: string) => {
        const v = errors?.[field];
        if (Array.isArray(v) && v.length > 0) return String(v[0]);
        if (typeof v === 'string') return v;
        return undefined;
      };

      const msg =
        firstError('full_name') ||
        firstError('identity_number') ||
        firstError('phone') ||
        firstError('address') ||
        firstError('bank_name') ||
        firstError('bank_account_number') ||
        firstError('bank_passbook') ||
        firstError('identity_document') ||
        firstError('selfie_with_id') ||
        normalizedMessage ||
        err?.message ||
        'Terjadi kesalahan. Silakan coba lagi.';

      // Also log raw error for debugging (so [object Object] is not a black box)
      // eslint-disable-next-line no-console
      console.error('Seller verification apply error:', responseData || err);

      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  // Loading status check
  if (checkingStatus) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
      </div>
    );
  }

  // Already approved
  if (existing?.status === 'approved') {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck className="h-10 w-10 text-success" />
          </div>
          <h2 className="text-3xl font-heading font-extrabold text-ink">Sudah Terverifikasi</h2>
          <p className="text-ink-3">Selamat, akun seller telah terverifikasi. Silakan login ulang jika role belum berubah.</p>
          <button onClick={() => navigate('/seller/dashboard')} className="w-full bg-brand text-white py-4 rounded-2xl font-extrabold">
            Buka Dashboard Seller
          </button>
        </div>
      </div>
    );
  }

  // Pending review
  if (existing?.status === 'pending') {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto">
            <Clock className="h-10 w-10 text-amber-500" />
          </div>
          <h2 className="text-3xl font-heading font-extrabold text-ink">Sedang Ditinjau</h2>
          <p className="text-ink-3 font-medium leading-relaxed">
            Data seller sedang dalam proses peninjauan admin. Kami akan memberi notifikasi dalam 1×24 jam.
          </p>
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-left">
            <p className="text-xs font-bold text-amber-700 uppercase tracking-wide mb-1">Status Permohonan</p>
            <p className="text-amber-800 font-extrabold">⏳ Menunggu Persetujuan Admin</p>
          </div>
          <button onClick={() => navigate('/buyer/dashboard')} className="w-full bg-ink text-white py-4 rounded-2xl font-extrabold">
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Rejected — can reapply
  const isRejected = existing?.status === 'rejected';

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-white">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-6 max-w-md"
        >
          <div className="w-24 h-24 bg-brand/10 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-brand/5 border border-brand/20">
            <ShieldCheck className="h-12 w-12 text-brand" />
          </div>
          <h2 className="text-3xl font-heading font-extrabold text-ink">Pendaftaran Terkirim!</h2>
          <p className="text-ink-3 font-medium leading-relaxed">
            Data Anda sedang dalam proses peninjauan oleh tim admin JASAQ. Kami akan memverifikasi dokumen Anda dalam waktu maksimal 1×24 jam.
          </p>
          <button
            onClick={() => navigate('/buyer/dashboard')}
            className="w-full bg-brand text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all"
          >
            Kembali ke Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  const FileUpload = ({ label, icon, field }: { label: string; icon: React.ReactNode; field: 'identity_document' | 'selfie_with_id' | 'bank_passbook' }) => (
    <div className="space-y-3">
      <label className="text-sm font-extrabold text-ink uppercase tracking-wide flex items-center gap-2">
        {icon} {label}
      </label>
      <div className="relative group overflow-hidden">
        <input
          type="file"
          className="hidden"
          id={field}
          accept="image/*,.pdf"
          onChange={(e) => handleFileChange(e, field)}
        />
        <label
          htmlFor={field}
          className={clsx(
            'flex flex-col items-center justify-center py-8 border-2 border-dashed rounded-3xl cursor-pointer transition-all h-40 overflow-hidden relative',
            files[field] ? 'bg-brand/5 border-brand' : 'bg-surface border-stone-warm hover:border-brand hover:bg-white'
          )}
        >
          {previews[field] ? (
            <img src={previews[field]} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
          ) : files[field] ? (
            <>
              <CheckCircle2 className="h-8 w-8 text-brand mb-2" />
              <p className="text-xs font-bold text-brand">{files[field]?.name}</p>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8 text-ink-4 mb-2 group-hover:text-brand" />
              <p className="text-xs font-bold text-ink-4 group-hover:text-brand">Upload File</p>
              <p className="text-[11px] text-ink-4">JPG, PNG, PDF · Maks 5MB</p>
            </>
          )}
        </label>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-surface">
      {/* Left: Info Banner */}
      <div className="hidden lg:flex w-[40%] bg-brand p-16 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-48 -mt-48" />
        <Link to="/buyer/dashboard" className="flex items-center gap-2 font-bold mb-12 hover:opacity-80 transition-all">
          <ArrowLeft className="h-5 w-5" /> Kembali ke Dashboard
        </Link>
        <div className="space-y-10 relative z-10">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-5xl font-heading font-extrabold leading-tight mb-6">
              Verifikasi Identitas<br />
              <span className="text-black/20">Keamanan Utama JASAQ.</span>
            </h1>
            <p className="text-white/80 text-lg">
              Setiap seller di JASAQ harus melalui verifikasi identitas untuk menjamin keamanan seluruh ekosistem marketplace.
            </p>
          </motion.div>
          <div className="space-y-8">
            {[
              { icon: <Fingerprint />, title: 'Verifikasi KYB/KYC', desc: 'Data Anda aman dan terenkripsi dalam sistem kami.' },
              { icon: <ShieldCheck />, title: 'Marketplace Terpercaya', desc: 'Verifikasi membangun kepercayaan lebih tinggi bagi pembeli.' },
              { icon: <Star />, title: 'Kualitas Prioritas', desc: 'Kami mengkurasi setiap seller yang bergabung.' },
            ].map((f, i) => (
              <div key={i} className="flex gap-4">
                <div className="p-3 bg-white/10 rounded-2xl h-fit">{f.icon}</div>
                <div>
                  <h4 className="font-heading font-extrabold text-white">{f.title}</h4>
                  <p className="text-sm text-white/60">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-3 p-4 bg-black/10 rounded-2xl border border-white/10">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <p className="text-xs font-bold leading-relaxed">Data Anda akan ditinjau oleh Admin secara manual.</p>
        </div>
      </div>

      {/* Right: Form */}
      <div className="w-full lg:w-[60%] p-8 md:p-20 flex justify-center overflow-y-auto">
        <div className="max-w-xl w-full">
          <header className="mb-12 text-center lg:text-left">
            <h2 className="text-4xl font-heading font-extrabold text-ink mb-2 tracking-tight">
              {isRejected ? 'Ajukan Ulang Permohonan' : 'Daftar Menjadi Seller'}
            </h2>
            <p className="text-ink-3 font-medium">Lengkapi data diri dan dokumen di bawah ini.</p>
          </header>

          {/* Rejection notice */}
          {isRejected && existing?.rejection_reason && (
            <div className="mb-8 p-5 bg-red-50 border border-red-200 rounded-2xl flex gap-3">
              <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-extrabold text-red-700 mb-1">Permohonan Sebelumnya Ditolak</p>
                <p className="text-xs text-red-600 font-medium leading-relaxed">{existing.rejection_reason}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8 pb-20">
            {/* Personal Info */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-sm font-extrabold text-ink uppercase tracking-wide flex items-center gap-2">
                    <User className="h-4 w-4 text-brand" /> Nama Lengkap
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Nama sesuai KTP"
                    className="w-full px-5 py-4 bg-white border border-stone-warm rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-extrabold text-ink uppercase tracking-wide">
                    No. Telepon
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="08xx xxxx xxxx"
                    className="w-full px-5 py-4 bg-white border border-stone-warm rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-extrabold text-ink uppercase tracking-wide">
                  NIK (Nomor KTP)
                </label>
                <input
                  required
                  type="text"
                  placeholder="16 Digit Nomor KTP"
                  maxLength={20}
                  className="w-full px-5 py-4 bg-white border border-stone-warm rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-bold tracking-[0.15em]"
                  value={formData.identity_number}
                  onChange={(e) => setFormData({ ...formData, identity_number: e.target.value })}
                />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-extrabold text-ink uppercase tracking-wide">
                  Alamat Lengkap
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Alamat sesuai KTP"
                  className="w-full px-5 py-4 bg-white border border-stone-warm rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-medium text-sm"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-sm font-extrabold text-ink uppercase tracking-wide">
                    Nama Bank / E-Wallet
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Contoh: BCA / GoPay"
                    className="w-full px-5 py-4 bg-white border border-stone-warm rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                    value={formData.bank_name}
                    onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-extrabold text-ink uppercase tracking-wide">
                    Nomor Rekening / HP
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Masukkan Nomor Rekening"
                    className="w-full px-5 py-4 bg-white border border-stone-warm rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                    value={formData.bank_account_number}
                    onChange={(e) => setFormData({ ...formData, bank_account_number: e.target.value })}
                  />
                </div>
              </div>

              </div>

            {/* Document Uploads */}
            <div className="space-y-6">
              <h3 className="text-sm font-extrabold text-ink uppercase tracking-wide flex items-center gap-2">
                <FileText className="h-4 w-4 text-brand" /> Dokumen Identitas
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FileUpload label="KTP / Identitas" icon={<CardIcon className="h-4 w-4 text-brand" />} field="identity_document" />
                <FileUpload label="Selfie dengan KTP" icon={<Camera className="h-4 w-4 text-brand" />} field="selfie_with_id" />
                <FileUpload label="Buku Tabungan" icon={<CardIcon className="h-4 w-4 text-brand" />} field="bank_passbook" />
              </div>
            </div>

            {/* Agreement */}
            <div className="p-6 bg-brand/5 border border-brand/10 rounded-3xl space-y-4">
              <div className="flex items-center gap-2 text-brand font-extrabold text-xs uppercase tracking-tighter">
                <ShieldCheck className="h-5 w-5" /> Konfirmasi Kebenaran Data
              </div>
              <div className="flex items-start gap-3">
                <input type="checkbox" required className="mt-1 w-5 h-5 rounded-lg text-brand focus:ring-brand" />
                <p className="text-[11px] text-brand/70 font-bold leading-relaxed">
                  Saya menjamin bahwa semua data dan dokumen yang saya unggah adalah asli dan benar. Saya bersedia menanggung konsekuensi hukum jika terbukti memalsukan identitas.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/buyer/dashboard')}
                className="flex-1 bg-white border border-stone-warm text-ink-3 py-5 rounded-[2rem] font-extrabold hover:bg-surface transition-all"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-[2] bg-brand hover:bg-brand-dark text-white py-5 rounded-[2rem] font-extrabold text-xl shadow-[var(--shadow-strong)] shadow-brand/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                    Mengirim Data...
                  </>
                ) : (
                  <><Send className="h-6 w-6" /> Kirim Permohonan Seller</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
