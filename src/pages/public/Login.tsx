import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../App';
import { toast } from '../../components/ui/Toast';

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return; // guards against a double-fire submitting (and racing) twice
    setLoading(true);
    setError('');
    try {
      const user = await login(email, password);
      setLoading(false);
      toast.success('Login berhasil. Selamat datang di JASAQ.');

      // Consume the one-shot redirect left by Register.tsx when the user picked "Seller"
      // at sign-up but the account is still a plain Buyer (no auto-login on register).
      const postLoginIntent = sessionStorage.getItem('jasaq_post_login_intent');
      if (postLoginIntent) sessionStorage.removeItem('jasaq_post_login_intent');

      if (user?.role === 'admin') navigate('/admin');
      else if (user?.role === 'seller') navigate('/seller/dashboard');
      else if (postLoginIntent === 'become-seller') navigate('/buyer/become-seller');
      else navigate('/buyer/dashboard');
    } catch (err: any) {
      setLoading(false);
      setError(err?.message || 'Email atau password yang Anda masukkan salah.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col lg:flex-row">

      {/* ── Left panel: editorial branding ─────────── */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-2/5 bg-ink flex-col p-12 xl:p-16 relative overflow-hidden">
        {/* Background texture */}
        <div className="absolute inset-0 bg-dots opacity-30 pointer-events-none" />

        {/* Top: wordmark */}
        <Link to="/" className="relative z-10 flex items-center gap-2.5 mb-auto">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
              <path d="M9 2V9M9 9L15 5.5M9 9L3 5.5" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-xl font-heading font-extrabold text-white">JASAQ</span>
        </Link>

        {/* Center: headline */}
        <div className="relative z-10 my-auto py-12 space-y-6">
          <div className="h-px w-12 bg-brand" />
          <h2 className="text-3xl xl:text-4xl font-heading font-extrabold text-white leading-tight">
            Selamat datang<br />kembali.
          </h2>
          <p className="text-sm text-white/50 leading-relaxed max-w-xs">
            Masuk untuk mengakses pesanan, pesan, dan dashboard akunmu.
          </p>

          {/* Trust points */}
          <div className="space-y-3 pt-2">
            {[
              'Pembayaran escrow — dana aman sampai kamu puas',
              'Seller terverifikasi oleh tim JASAQ',
              'Respon cepat dari ribuan expert aktif',
            ].map(point => (
              <div key={point} className="flex items-start gap-3">
                <div className="h-1.5 w-1.5 rounded-full bg-brand shrink-0 mt-1.5" />
                <p className="text-sm text-white/50">{point}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom: copyright */}
        <p className="relative z-10 text-xs text-white/20 font-medium">
          © 2026 JASAQ — Dibuat di Indonesia
        </p>
      </div>

      {/* ── Right panel: login form ─────────────────── */}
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
            <h1 className="text-2xl font-heading font-extrabold text-ink mb-1">Masuk</h1>
            <p className="text-sm text-ink-3">
              Belum punya akun?{' '}
              <Link to="/register" className="text-brand font-semibold hover:underline">
                Daftar gratis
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
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-sm font-semibold text-ink">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-sm font-semibold text-ink">
                  Kata Sandi
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Lupa password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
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

            {/* Remember me */}
            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-stone-warm text-brand focus:ring-brand/30 focus:ring-2"
              />
              <span className="text-sm text-ink-3 group-hover:text-ink transition-colors">
                Ingat saya
              </span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 text-sm mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sedang masuk...
                </>
              ) : (
                <>
                  Masuk ke Akun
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
