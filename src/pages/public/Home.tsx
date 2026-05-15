import { motion } from 'motion/react';
import { Search, Rocket, ShieldCheck, Zap, Star, TrendingUp, Users, ShoppingCart, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES, SERVICES } from '../../lib/mockData';
import ServiceCard from '../../components/ui/ServiceCard';

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  
  const popularTags = ['Desain Logo', 'Landing Page', 'Edit Video YouTube', 'Translate Inggris', 'Toko Online'];

  const stats = [
    { label: 'Total Jasa', value: '12K+', icon: <Rocket className="h-5 w-5" /> },
    { label: 'Penjual Terverifikasi', value: '5K+', icon: <ShieldCheck className="h-5 w-5" /> },
    { label: 'Transaksi Sukses', value: '45K+', icon: <Zap className="h-5 w-5" /> },
    { label: 'Rating Kepuasan', value: '4.9', icon: <Star className="h-5 w-5" /> },
  ];

  return (
    <div className="space-y-20 pb-20 overflow-x-hidden">
      {/* Section 1: Hero Section */}
      <section className="relative pt-24 pb-36 overflow-hidden bg-grid">
        {/* Advanced Background Decorations */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-brand/10 via-transparent to-accent/5 -z-10 origin-top-left"></div>
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            x: [0, 50, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-48 -right-48 w-[600px] h-[600px] bg-brand/10 rounded-full blur-[120px] -z-10"
        ></motion.div>
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            y: [0, 100, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 -left-48 w-96 h-96 bg-accent/5 rounded-full blur-[100px] -z-10"
        ></motion.div>
        
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand/10 text-brand rounded-full text-[10px] font-black uppercase tracking-widest mb-8 border border-brand/20">
              <Zap className="h-3 w-3" /> Marketplace Jasa #1 di Indonesia
            </div>
            
            <h1 className="text-5xl md:text-8xl font-black text-slate-900 leading-[0.95] mb-8 tracking-tighter">
              Solusi Jasa <br /> 
              <span className="text-glow text-brand">Tanpa Ribet.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
              Temukan ribuan expert digital yang siap mewujudkan ide-idemu menjadi kenyataan dengan aman dan profesional.
            </p>

            {/* Main Search Bar */}
            <div className="max-w-3xl mx-auto mb-12">
              <div className="bg-white/80 backdrop-blur-xl p-2 rounded-[2rem] shadow-2xl flex flex-col md:flex-row gap-2 border border-white/50">
                <div className="flex-1 flex items-center px-6 gap-4 border-b md:border-b-0 md:border-r border-slate-100 mb-2 md:mb-0">
                  <Search className="h-6 w-6 text-brand shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Cari jasa 'Desain Logo minimalis'..."
                    className="w-full py-5 bg-transparent border-none focus:ring-0 text-slate-900 font-bold placeholder:text-slate-400 text-lg"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <button 
                  onClick={() => navigate(`/services?search=${searchQuery}`)}
                  className="bg-brand hover:bg-brand-dark text-white px-12 py-5 rounded-[1.5rem] font-black transition-all shadow-xl shadow-brand/30 active:scale-95 text-lg group"
                >
                  <span className="flex items-center gap-2">Cari <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" /></span>
                </button>
              </div>
            </div>

            {/* Popular Tags */}
            <div className="flex flex-wrap justify-center items-center gap-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Top Searches:</span>
              {popularTags.map(tag => (
                <button 
                  key={tag}
                  onClick={() => navigate(`/services?search=${tag}`)}
                  className="px-5 py-2 bg-white/50 backdrop-blur-sm border border-slate-200/50 rounded-full text-xs font-bold text-slate-600 hover:border-brand hover:text-brand hover:bg-brand/5 transition-all active:scale-95"
                >
                  {tag}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Kategori Populer */}
      <section className="max-w-7xl mx-auto px-4 relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <h2 className="text-4xl font-heading font-black text-slate-900 mb-2 tracking-tighter">Kategori <span className="text-brand">Favorit.</span></h2>
            <p className="text-slate-500 font-medium">Temukan spesialis untuk setiap aspek bisnis digitalmu.</p>
          </div>
          <button className="px-6 py-2 bg-slate-100 text-slate-900 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-brand hover:text-white transition-all">Lihat Semua</button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.slice(0, 8).map((cat, idx) => (
            <motion.button
              key={cat.id}
              whileHover={{ y: -8 }}
              onClick={() => navigate(`/services?category=${cat.slug}`)}
              className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center gap-5 group transition-all hover:shadow-2xl hover:border-brand/20 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-transparent group-hover:bg-brand transition-colors"></div>
              <div 
                className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mb-2 transition-all group-hover:scale-110 group-hover:rotate-6 shadow-sm"
                style={{ backgroundColor: `${cat.color}10`, color: cat.color }}
              >
                {cat.icon}
              </div>
              <div>
                <h3 className="font-heading font-black text-slate-900 text-lg tracking-tight mb-1">{cat.name}</h3>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Available 1.2k+ jobs</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Section 3: Jasa Unggulan */}
      <section className="bg-slate-950 py-40 text-white overflow-hidden relative">
        {/* Advanced dark background accents */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand/40 rounded-full blur-[160px] opacity-20"></div>
        <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-accent/30 rounded-full blur-[140px] opacity-10"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-grid opacity-5"></div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-brand font-black text-[10px] tracking-widest uppercase mb-6 bg-brand/10 px-3 py-1 rounded-full border border-brand/20">
                <TrendingUp className="h-4 w-4" /> Selected Trending
              </div>
              <h2 className="text-4xl md:text-5xl font-heading font-black text-white mb-6 leading-[1.1] tracking-tighter">Paling Banyak <br /> <span className="text-brand">Diminati Community.</span></h2>
              <p className="text-slate-400 text-lg font-medium leading-relaxed">
                Kurasi jasa dengan index kepuasan tertinggi 99.8% dari ribuan ulasan pekan ini.
              </p>
            </div>
            <button 
              onClick={() => navigate('/services')}
              className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white hover:text-slate-950 transition-all font-black text-sm uppercase tracking-widest"
            >
              Check All Services
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {(() => {
              const localServices = JSON.parse(localStorage.getItem('jasaq_local_services') || '[]');
              const activeLocal = localServices.filter((s: any) => s.status === 'active');
              const allFeatured = [...activeLocal, ...SERVICES].slice(0, 4);
              return allFeatured.map(service => (
                <ServiceCard key={service.id} service={service} />
              ));
            })()}
          </div>
        </div>
      </section>

      {/* Section 4: Cara Kerja */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 scroll-mt-32">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest mb-6">
            Workflow
          </div>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-slate-900 mb-6 tracking-tighter">Mulai Dalam <span className="text-brand">4 Langkah.</span></h2>
          <p className="text-slate-500 max-w-xl mx-auto font-medium">Kami membangun ekosistem yang aman untuk menghubungkan Buyer dan Seller secara efisien.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { step: '01', title: 'Buat Akun', desc: 'Daftar sebagai Buyer dalam hitungan detik.', icon: <Users className="h-7 w-7" /> },
            { step: '02', title: 'Cari Jasa', desc: 'Filter jasa berdasarkan rating, harga, dan waktu.', icon: <Search className="h-7 w-7" /> },
            { step: '03', title: 'Secure Payment', desc: 'Dana Anda aman di JASAQ Escrow sampai tugas selesai.', icon: <ShoppingCart className="h-7 w-7" /> },
            { step: '04', title: 'Project Success', desc: 'Terima hasil kerja digital berkualitas tinggi.', icon: <ShieldCheck className="h-7 w-7" /> }
          ].map((item, i) => (
            <div key={i} className="relative p-10 rounded-[2.5rem] bg-white border border-slate-100 text-center group hover:border-brand/40 transition-all duration-500 hover:shadow-2xl">
              <div className="w-20 h-20 bg-brand-light text-brand rounded-[1.5rem] flex items-center justify-center mx-auto mb-8 transition-all duration-500 group-hover:scale-110 group-hover:rotate-12 group-hover:bg-brand group-hover:text-white shadow-sm">
                {item.icon}
              </div>
              <h3 className="font-heading font-black text-slate-900 mb-4 text-xl tracking-tight">{item.title}</h3>
              <p className="text-sm font-medium text-slate-500 leading-relaxed">{item.desc}</p>
              <span className="absolute top-6 right-8 text-5xl font-black text-slate-100/50 -z-0 group-hover:text-brand/10 transition-all duration-500 select-none">
                {item.step}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Statistik */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-brand -z-10"></div>
        <div className="absolute inset-0 bg-grid opacity-10 -z-10"></div>
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="flex flex-col items-center text-center p-8 rounded-[2rem] bg-white/5 backdrop-blur-md border border-white/10 group hover:bg-white/10 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform">
                  {stat.icon}
                </div>
                <div className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tighter">{stat.value}</div>
                <div className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: CTA Banner Seller */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="relative rounded-[4rem] bg-slate-900 overflow-hidden py-24 px-8 md:px-24 border border-white/5">
          {/* Glowing gradients */}
          <div className="absolute -bottom-48 -left-48 w-full h-full bg-brand/30 rounded-full blur-[120px] opacity-40"></div>
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand/20 to-transparent"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-16">
            <div className="max-w-2xl text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 text-brand rounded-full text-[10px] font-black uppercase tracking-widest mb-8 border border-white/10">
                Join our network
              </div>
              <h2 className="text-4xl md:text-6xl font-heading font-black text-white mb-8 leading-[1] tracking-tighter">
                Jadilah Bagian Dari <br />
                <span className="text-brand">Digital Revolution.</span>
              </h2>
              <p className="text-slate-400 mb-12 text-lg font-medium leading-relaxed max-w-lg">
                Monetisasi keahlianmu dan bangun reputasi internasional bersama JASAQ. Keamanan pembayaran dijamin oleh sistem escrow tercanggih.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button 
                  onClick={() => navigate('/register')}
                  className="w-full sm:w-auto bg-brand hover:ring-4 hover:ring-brand/30 text-white px-12 py-5 rounded-2xl font-black text-lg transition-all shadow-2xl shadow-brand/40 active:scale-95"
                >
                  Daftar Seller Sekarang
                </button>
                <button className="w-full sm:w-auto px-8 py-5 text-white font-bold hover:bg-white/5 rounded-2xl transition-all">
                  Pelajari Lebih Lanjut
                </button>
              </div>
            </div>
            
            <motion.div 
              initial={{ rotate: 10, scale: 0.9, opacity: 0 }}
              whileInView={{ rotate: 5, scale: 1, opacity: 1 }}
              transition={{ duration: 1 }}
              className="relative hidden lg:block"
            >
              <div className="absolute inset-0 bg-brand/20 blur-3xl -z-10 rounded-full"></div>
              <img 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800" 
                alt="Seller success" 
                className="w-[450px] rounded-[3rem] shadow-2xl border-4 border-slate-800"
              />
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
