import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, ShieldCheck, Globe, Star } from 'lucide-react';
import { useApp } from '../../App';
import { motion } from 'motion/react';

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await login(email);
    setLoading(false);
    navigate('/');
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex bg-white">
      {/* Left side: Branding/Illustrations */}
      <div className="hidden lg:flex w-1/2 bg-brand p-20 flex-col justify-between relative overflow-hidden">
        {/* Background Patterns */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-2xl -ml-32 -mb-32"></div>

        <Link to="/" className="text-3xl font-heading font-black text-white relative z-10">JASAQ</Link>
        
        <div className="relative z-10 space-y-8">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl font-heading font-black text-white leading-tight"
          >
            Mulai Perjalanan <br /> Profesionalmu Disini.
          </motion.h2>
          
          <div className="space-y-6">
            {[
              { icon: <ShieldCheck className="h-5 w-5" />, text: "Transaksi Aman Bergaransi" },
              { icon: <Globe className="h-5 w-5" />, text: "Ribuan Talenta Terverifikasi" },
              { icon: <Star className="h-5 w-5" />, text: "Kualitas Pekerjaan Terbaik" }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="flex items-center gap-3 text-white/90 font-bold"
              >
                <div className="p-2 bg-white/20 rounded-lg">{feature.icon}</div>
                <span>{feature.text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-white/60 text-sm">
          © 2026 JASAQ Team. Built for professionals.
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-16">
        <div className="max-w-md w-full space-y-10">
          <div>
            <h1 className="text-3xl font-heading font-black text-slate-900 mb-2">Selamat Datang Kembali</h1>
            <p className="text-slate-500">Masuk ke akun JASAQ Anda untuk melanjutkan.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Email</label>
                <div className="relative">
                  <input 
                    type="email" 
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand focus:border-transparent transition-all outline-none"
                  />
                  <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-slate-700">Kata Sandi</label>
                  <Link to="/forgot-password" title="Lupa Password" className="text-xs font-bold text-brand hover:underline">Lupa Password?</Link>
                </div>
                <div className="relative">
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand focus:border-transparent transition-all outline-none"
                  />
                  <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" className="w-4 h-4 rounded text-brand focus:ring-brand" />
              <span className="text-sm text-slate-500 font-medium tracking-tight">Ingat saya untuk sesi berikutnya</span>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-dark text-white py-4 rounded-2xl font-black text-lg transition-all shadow-xl shadow-brand/20 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? 'Sedang Masuk...' : 'Masuk Sekarang'} <ArrowRight className="h-5 w-5" />
            </button>
          </form>

          <footer className="text-center text-sm text-slate-500">
            Belum punya akun? <Link to="/register" className="text-brand font-black hover:underline" title="Daftar Akun">Daftar Akun Gratis</Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
