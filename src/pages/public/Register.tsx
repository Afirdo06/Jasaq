import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, ShoppingBag, Store } from 'lucide-react';
import { useApp } from '../../App';
import { toast } from '../../components/ui/Toast';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [intent, setIntent] = useState<'buyer' | 'seller'>('buyer');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const form = e.target as HTMLFormElement;
      const elements = form.elements as any;

      const name = (elements.namedItem('name') as HTMLInputElement)?.value ?? '';
      const username = (elements.namedItem('username') as HTMLInputElement)?.value ?? '';
      const email = (elements.namedItem('email') as HTMLInputElement)?.value ?? '';
      const password = (elements.namedItem('password') as HTMLInputElement)?.value ?? '';
      const passwordConfirmation = (elements.namedItem('password_confirmation') as HTMLInputElement)?.value ?? '';

      if (password !== passwordConfirmation) {
        setLoading(false);
        setError('Konfirmasi kata sandi tidak cocok.');
        return;
      }

      await register({ name, username, email, password, password_confirmation: passwordConfirmation, role: intent });
      setLoading(false);
      toast.success('Registrasi berhasil. Masukkan kode yang dikirim ke email kamu.');

      // Registration never auto-logs-in (no session is created) and now always requires
      // OTP entry first. Stash the seller intent so Login.tsx can pick it up and redirect
      // into the verification form right after the user actually signs in post-OTP.
      if (intent === 'seller') {
        sessionStorage.setItem('jasaq_post_login_intent', 'become-seller');
      }

      navigate('/verify-otp', { state: { email } });
    } catch (err: any) {
      setLoading(false);
      const msg = err?.message || err?.errors?.email?.[0] || 'Registrasi gagal. Silakan periksa kembali data yang diinputkan.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col lg:flex-row">

      {/* ── Left panel ──────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-2/5 bg-surface-2 flex-col p-12 xl:p-16 relative overflow-hidden border-r border-stone-warm">
        <div className="absolute inset-0 bg-lines opacity-50 pointer-events-none" />

        {/* Logo */}
        <Link to="/" className="relative z-10 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
              <path d="M9 2V9M9 9L15 5.5M9 9L3 5.5" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-xl font-heading font-extrabold text-ink">JASAQ</span>
        </Link>

        {/* Center */}
        <div className="relative z-10 my-auto py-12 space-y-8">
          <div className="h-px w-12 bg-brand" />
          <div className="space-y-3">
            <h2 className="text-3xl xl:text-4xl font-heading font-extrabold text-ink leading-tight">
              Bergabung dan<br />mulai bertransaksi.
            </h2>
            <p className="text-sm text-ink-3 leading-relaxed max-w-xs">
              Daftar sebagai Buyer dalam 30 detik. Kamu bisa upgrade menjadi Seller kapan saja.
            </p>
          </div>

          {/* Yang kamu dapat — semuanya perilaku sistem yang benar-benar berjalan,
              bukan angka pemasaran. */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'Gratis', label: 'Tanpa biaya pendaftaran' },
              { value: 'Escrow', label: 'Dana ditahan sampai kamu konfirmasi' },
              { value: 'Verifikasi', label: 'Email dicek saat mendaftar' },
              { value: 'Ulasan', label: 'Rating dari pesanan yang selesai' },
            ].map(s => (
              <div key={s.label} className="p-4 bg-white rounded-2xl border border-stone-warm">
                <p className="text-lg font-heading font-extrabold text-ink">{s.value}</p>
                <p className="text-xs text-ink-4 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-ink-4 font-medium">
          © 2026 JASAQ
        </p>
      </div>

      {/* ── Right panel: form ───────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-surface">
        <div className="w-full max-w-md">

          {/* Header */}
          <div className="mb-8">
            {/* Mobile logo */}
            <Link to="/" className="flex lg:hidden items-center gap-2 mb-6">
              <div className="w-7 h-7 bg-brand rounded-lg flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
                  <path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
                  <path d="M9 2V9M9 9L15 5.5M9 9L3 5.5" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-lg font-heading font-extrabold text-ink">JASAQ</span>
            </Link>
            <h1 className="text-2xl font-heading font-extrabold text-ink mb-1">Buat Akun</h1>
            <p className="text-sm text-ink-3">
              Sudah punya akun?{' '}
              <Link to="/login" className="text-brand font-semibold hover:underline">
                Masuk sekarang
              </Link>
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="h-1.5 w-1.5 rounded-full bg-red-500 shrink-0 mt-1.5" />
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Name */}
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="text-sm font-semibold text-ink">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="John Doe"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Username */}
            <div className="space-y-1.5">
              <label htmlFor="reg-username" className="text-sm font-semibold text-ink">Nama Pengguna</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-4 text-sm font-medium pointer-events-none">@</span>
                <input
                  id="reg-username"
                  name="username"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="johndoe123"
                  className="input-field pl-8"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="text-sm font-semibold text-ink">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nama@email.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="text-sm font-semibold text-ink">Kata Sandi</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  placeholder="Min. 8 karakter"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-4 hover:text-ink transition-colors"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Password confirmation */}
            <div className="space-y-1.5">
              <label htmlFor="reg-password-confirmation" className="text-sm font-semibold text-ink">Konfirmasi Kata Sandi</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
                <input
                  id="reg-password-confirmation"
                  name="password_confirmation"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  placeholder="Ulangi kata sandi"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Role intent */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-ink">Daftar sebagai</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setIntent('buyer')}
                  className={`flex items-center gap-2 justify-center rounded-xl border py-2.5 text-sm font-semibold transition-colors ${
                    intent === 'buyer' ? 'border-brand bg-brand-light text-brand' : 'border-stone-warm text-ink-3 hover:border-ink-4'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" /> Buyer
                </button>
                <button
                  type="button"
                  onClick={() => setIntent('seller')}
                  className={`flex items-center gap-2 justify-center rounded-xl border py-2.5 text-sm font-semibold transition-colors ${
                    intent === 'seller' ? 'border-brand bg-brand-light text-brand' : 'border-stone-warm text-ink-3 hover:border-ink-4'
                  }`}
                >
                  <Store className="h-4 w-4" /> Seller
                </button>
              </div>
            </div>

            {/* Info box */}
            <div className="flex items-start gap-3 p-3.5 bg-brand-light rounded-xl border border-brand/15">
              <div className="h-1.5 w-1.5 rounded-full bg-brand shrink-0 mt-1.5" />
              <p className="text-xs text-ink-2 leading-relaxed">
                {intent === 'seller' ? (
                  <>Akunmu akan mulai sebagai <strong>Buyer</strong>. Setelah daftar, kamu akan diarahkan mengisi formulir verifikasi Seller (KTP, selfie, buku tabungan) — statusmu berubah menjadi Seller setelah disetujui Admin.</>
                ) : (
                  <>Kamu akan terdaftar sebagai <strong>Buyer</strong>. Untuk berjualan, ajukan permohonan Seller melalui dashboard setelah login.</>
                )}
              </p>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                required
                className="mt-0.5 h-4 w-4 rounded border-stone-warm text-brand focus:ring-brand/30 focus:ring-2 shrink-0"
              />
              <span className="text-xs text-ink-3 leading-relaxed group-hover:text-ink-2 transition-colors">
                Saya menyetujui{' '}
                <Link to="/terms" className="text-brand font-semibold hover:underline">Syarat & Ketentuan</Link>
                {' '}serta{' '}
                <Link to="/privacy" className="text-brand font-semibold hover:underline">Kebijakan Privasi</Link>{' '}
                JASAQ.
              </span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Membuat akun...
                </>
              ) : (
                <>
                  Daftar Sekarang — Gratis
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
