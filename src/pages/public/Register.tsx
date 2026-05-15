import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, ShieldCheck, ShoppingBag, Rocket } from 'lucide-react';
import { useApp } from '../../App';
import { motion } from 'motion/react';
import { clsx } from 'clsx';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate register with default role 'buyer'
    const newUser = {
      id: `USR-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      name: (e.target as any).elements[0].value,
      email: (e.target as any).elements[1].value,
      role: 'buyer',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`
    };
    // In a real app we'd save this to a DB. For this prototype we rely on the login simulation or local storage if needed.
    // However, the login page usually has its own mock logic.
    
    setTimeout(() => {
      setLoading(false);
      navigate('/login');
    }, 1500);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex bg-white">
      {/* Left side: Branding */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 p-20 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand/20 rounded-full blur-3xl -mr-48 -mt-48"></div>
        
        <Link to="/" className="text-3xl font-heading font-black text-brand relative z-10">JASAQ</Link>
        
        <div className="relative z-10 space-y-8">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-heading font-black text-white leading-tight"
          >
            Bergabung Bersama <br /> Komunitas Profesional <br /> <span className="text-brand">Terbesar.</span>
          </motion.h2>
          
          <p className="text-slate-400 text-lg max-w-sm">
            Dapatkan akses ke ribuan jasa berkualitas dan mulai perjalanan digitalmu hari ini.
          </p>

          <div className="flex -space-x-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="w-12 h-12 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} alt="user" />
              </div>
            ))}
            <div className="w-12 h-12 rounded-full border-4 border-slate-900 bg-brand flex items-center justify-center text-xs font-black text-white">
              +5K
            </div>
          </div>
        </div>

        <div className="relative z-10 flex gap-6 text-slate-500 text-xs font-bold uppercase tracking-widest">
          <span>Trusted by Pros</span>
          <span>Secure Payments</span>
          <span>24/7 Support</span>
        </div>
      </div>

      {/* Right side: Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-16">
        <div className="max-w-md w-full space-y-10">
          <div>
            <h1 className="text-4xl font-heading font-black text-slate-900 mb-2 tracking-tighter">Buat Akun</h1>
            <p className="text-slate-500 font-medium text-sm">Bergabunglah sebagai Buyer untuk mulai menjelajahi jasa terbaik.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Nama Lengkap</label>
                <div className="relative">
                  <input type="text" required placeholder="John Doe" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium" />
                  <User className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Email Utama</label>
                <div className="relative">
                  <input type="email" required placeholder="nama@email.com" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium" />
                  <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Kata Sandi</label>
                <div className="relative">
                  <input type="password" required placeholder="••••••••" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium" />
                  <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="p-4 bg-brand/5 border border-brand/10 rounded-2xl flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-brand shrink-0 mt-0.5" />
              <p className="text-[10px] text-brand/70 font-bold leading-relaxed uppercase tracking-wider">
                Anda akan terdaftar sebagai <span className="text-brand">Buyer</span>. Untuk menjadi <span className="text-brand">Seller</span>, Anda dapat mengajukan permohonan melalui dashboard setelah login.
              </p>
            </div>

            <div className="flex items-start gap-2">
              <input type="checkbox" required className="mt-1 w-4 h-4 rounded text-brand focus:ring-brand" />
              <p className="text-[11px] text-slate-500 leading-normal font-medium">
                Saya menyetujui semua <Link to="/terms" className="text-brand font-bold hover:underline">Syarat & Ketentuan</Link> serta <Link to="/privacy" className="text-brand font-bold hover:underline">Kebijakan Privasi</Link> JASAQ.
              </p>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-dark text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-brand/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? 'Membuat Akun...' : 'Daftar Sekarang'} <ArrowRight className="h-5 w-5" />
            </button>
          </form>

          <footer className="text-center text-sm text-slate-500 font-medium">
            Sudah punya akun JASAQ? <Link to="/login" className="text-brand font-black hover:underline ml-1">Masuk Sekarang</Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
