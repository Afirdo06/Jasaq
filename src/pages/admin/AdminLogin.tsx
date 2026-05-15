import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck, 
  Activity, Globe, Zap, CheckCircle2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../App';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate Admin Auth
    setTimeout(() => {
      if (email === 'admin@jasaq.com' && password === 'admin123') {
        const adminUser = {
          id: 'admin-1',
          name: 'Super Admin',
          email: 'admin@jasaq.com',
          role: 'admin' as const,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin'
        };
        localStorage.setItem('jasaq_user', JSON.stringify(adminUser));
        window.location.href = '/admin';
      } else {
        setError('Kredensial admin tidak valid. Silakan periksa kembali.');
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex overflow-hidden font-sans selection:bg-violet-500/30">
      {/* Decorative Blur Orbs */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/20 blur-[120px] rounded-full animate-pulse"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>

      {/* Left Side: Branding & Info */}
      <div className="hidden lg:flex flex-1 flex-col p-12 relative z-10 border-r border-white/5 bg-white/[0.02]">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 mb-20"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20">
            <ShieldCheck className="text-white h-7 w-7" />
          </div>
          <span className="text-2xl font-black text-white tracking-tighter">JASAQ <span className="text-violet-400">ADMIN</span></span>
        </motion.div>

        <div className="flex-1 flex flex-col justify-center max-w-xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl font-black text-white leading-[1.1] mb-6 tracking-tight"
          >
            JASAQ <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
              Admin Panel
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-xl font-medium leading-relaxed mb-12"
          >
            Kelola marketplace jasa digital dengan aman dan realtime. <br />
            Monitoring transaksi, verifikasi seller, dan kendali sistem penuh.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-6"
          >
            {[
              { label: 'Realtime Monitor', icon: <Activity className="h-5 w-5" />, desc: 'System health check' },
              { label: 'Global Access', icon: <Globe className="h-5 w-5" />, desc: 'Marketplace control' },
              { label: 'Fast Response', icon: <Zap className="h-5 w-5" />, desc: 'Escrow resolution' },
              { label: 'Trusted System', icon: <CheckCircle2 className="h-5 w-5" />, desc: 'Identity verified' }
            ].map((item, i) => (
              <div key={i} className="p-5 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md">
                <div className="text-violet-400 mb-3">{item.icon}</div>
                <h4 className="text-white font-bold text-sm mb-1">{item.label}</h4>
                <p className="text-slate-500 text-xs font-medium">{item.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="mt-auto text-slate-500 text-xs font-bold uppercase tracking-widest">
          © 2024 JASAQ DIGITAL INDONESIA • VERSION 2.4.0-STABLE
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            {/* Glossy Reflection Card Effect */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-violet-500/50 to-transparent"></div>
            
            <div className="text-center mb-10">
              <motion.div 
                initial={{ rotate: -20, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/10"
              >
                <Lock className="text-violet-400 h-8 w-8" />
              </motion.div>
              <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Admin Login</h2>
              <p className="text-slate-400 text-sm font-medium">Masuk ke panel administrator JASAQ</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-bold text-center"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-4">
                {/* Email Input */}
                <div className="group/input relative">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Administrator Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500 group-focus-within/input:text-violet-400 transition-colors" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-sm font-medium focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 focus:bg-white/[0.08] outline-none transition-all"
                      placeholder="admin@jasaq.com"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="group/input relative">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Access Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500 group-focus-within/input:text-violet-400 transition-colors" />
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-sm font-medium focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 focus:bg-white/[0.08] outline-none transition-all"
                      placeholder="••••••••"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <label className="flex items-center gap-2 cursor-pointer group/check">
                  <div className="relative">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-5 h-5 bg-white/5 border border-white/10 rounded-md peer-checked:bg-violet-500 peer-checked:border-violet-500 transition-all"></div>
                    <CheckCircle2 className="absolute inset-0 h-5 w-5 text-white opacity-0 peer-checked:opacity-100 transition-opacity p-1" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 group-hover:text-slate-300 transition-colors">Ingat Sesi Ini</span>
                </label>
                <button type="button" className="text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors">Lupa Password?</button>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full group relative py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-violet-600/20 hover:shadow-violet-600/40 hover:-translate-y-1 active:scale-95 transition-all disabled:opacity-50 disabled:translate-y-0 overflow-hidden"
              >
                <div className="relative z-10 flex items-center justify-center gap-2">
                  {isLoading ? (
                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      Masuk ke Dashboard <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </div>
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-white/5 text-center">
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                System Security: <span className="text-emerald-500">AES-256 Encrypted</span>
              </p>
            </div>
          </div>
          
          <motion.button 
            onClick={() => navigate('/')}
            className="mt-8 w-full py-4 text-slate-500 hover:text-violet-400 font-bold text-sm transition-colors flex items-center justify-center gap-2"
          >
            Kembali ke Marketplace JASAQ
          </motion.button>
        </motion.div>
      </div>

      {/* Decorative Elements */}
      <div className="fixed top-[20%] right-[10%] w-px h-[60%] bg-gradient-to-b from-transparent via-violet-500/20 to-transparent"></div>
    </div>
  );
}
