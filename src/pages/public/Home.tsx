import { motion } from 'motion/react';
import { Search, ArrowRight, ShieldCheck, Clock, Star, TrendingUp, ChevronRight, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { categoryApi } from '../../api/category.api';
import ServiceCard from '../../components/ui/ServiceCard';
import { serviceService } from '../../services/service.service';

const POPULAR_SEARCHES = ['Desain Logo', 'Landing Page', 'Edit Video', 'Translate Inggris', 'Toko Online'];

const CATEGORY_ICONS: Record<string, string> = {
  'desain-grafis': '✦',
  'edit-video': '▶',
  'pembuatan-website': '⬡',
  'penulisan-konten': '✎',
  'fotografi': '◎',
  'marketing': '◈',
  'animasi': '◉',
  'musik': '♩',
};

const HOW_IT_WORKS = [
  {
    num: '01',
    title: 'Temukan Jasa',
    desc: 'Telusuri ratusan kategori jasa dari kreator terverifikasi.',
    color: 'bg-brand-light text-brand',
  },
  {
    num: '02',
    title: 'Chat & Diskusi',
    desc: 'Hubungi seller secara langsung untuk negosiasi spesifikasi.',
    color: 'bg-accent-light text-accent-dark',
  },
  {
    num: '03',
    title: 'Bayar Aman',
    desc: 'Dana tersimpan di escrow JASAQ — tidak diteruskan hingga kamu puas.',
    color: 'bg-success/10 text-success',
  },
  {
    num: '04',
    title: 'Terima Hasil',
    desc: 'Konfirmasi penyelesaian dan berikan ulasan jujurmu.',
    color: 'bg-purple-50 text-purple-700',
  },
];

const TRUST_MARKS = [
  { value: '12.000+', label: 'Jasa tersedia' },
  { value: '5.000+', label: 'Seller terverifikasi' },
  { value: '45.000+', label: 'Transaksi selesai' },
  { value: '4,9 ★', label: 'Rata-rata rating' },
];

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredServices, setFeaturedServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);

  useEffect(() => {
    serviceService.getAllServices()
      .then(services => {
        const list = Array.isArray(services) ? services : [];
        setFeaturedServices(list.slice(0, 6));
      })
      .catch(() => setFeaturedServices([]))
      .finally(() => setIsLoadingServices(false));

    categoryApi.fetchAll()
      .then(cats => setCategories(cats || []))
      .catch(() => setCategories([]));
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/services');
    }
  };

  return (
    <div className="overflow-x-hidden">

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 1 · HERO — Split layout
          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="bg-surface-2 relative overflow-hidden">
        {/* Subtle background texture — bukan blob berputar */}
        <div className="absolute inset-0 bg-dots opacity-60 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* ── Left: Copy ─────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="order-2 lg:order-1"
            >
              {/* Eyebrow */}
              <div className="flex items-center gap-2 mb-6">
                <div className="h-px w-8 bg-brand" />
                <span className="eyebrow text-brand">Marketplace Jasa Digital</span>
              </div>

              <h1 className="text-display text-ink mb-5">
                Temukan Expert<br />
                <span className="text-brand">yang Tepat,</span><br />
                <span className="text-ink-2 font-normal" style={{ fontSize: '0.6em', letterSpacing: '-0.01em' }}>
                  bukan sekadar pekerja.
                </span>
              </h1>

              <p className="text-base text-ink-3 leading-relaxed mb-8 max-w-md font-normal">
                Ribuan kreator Indonesia terverifikasi siap mengerjakan jasa desain, video, website, dan lainnya — dengan sistem pembayaran escrow yang aman.
              </p>

              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row gap-2 mb-5 max-w-lg">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
                  <input
                    type="text"
                    id="hero-search"
                    placeholder="Desain logo, edit video, website..."
                    className="w-full pl-11 pr-4 py-3.5 bg-white border border-stone-warm rounded-xl text-sm font-medium text-ink placeholder:text-ink-4 outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15 transition-all shadow-sm"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="btn-primary px-6 py-3.5 text-sm shrink-0"
                >
                  Cari Sekarang
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Popular tags */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-ink-4 font-medium">Populer:</span>
                {POPULAR_SEARCHES.map(tag => (
                  <button
                    key={tag}
                    onClick={() => navigate(`/services?search=${encodeURIComponent(tag)}`)}
                    className="text-xs text-ink-2 font-medium border border-stone-warm px-3 py-1.5 rounded-full hover:border-brand hover:text-brand hover:bg-brand-light transition-all duration-200"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Trust marks — deret kecil di bawah */}
              <div className="mt-10 pt-8 border-t border-stone-warm grid grid-cols-2 sm:grid-cols-4 gap-4">
                {TRUST_MARKS.map(m => (
                  <div key={m.label}>
                    <p className="text-lg font-heading font-extrabold text-ink">{m.value}</p>
                    <p className="text-xs text-ink-4 mt-0.5">{m.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* ── Right: Visual mosaic ─────────────── */}
            <motion.div
              initial={{ opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="order-1 lg:order-2 relative"
            >
              {/* Mosaic grid — lebih editorial dari gambar satu besar */}
              <div className="grid grid-cols-3 grid-rows-3 gap-3 h-[420px] lg:h-[480px]">
                {/* Block 1 — tall left */}
                <div className="col-span-1 row-span-2 rounded-2xl overflow-hidden bg-stone-warm relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-brand/80 to-brand-dark flex flex-col items-center justify-center text-white p-4">
                    <Star className="h-8 w-8 mb-3 fill-amber-300 text-amber-300" />
                    <p className="text-2xl font-heading font-extrabold">4.9</p>
                    <p className="text-[11px] font-medium opacity-80 text-center mt-1">Rating kepuasan</p>
                  </div>
                </div>

                {/* Block 2 — top middle+right */}
                <div className="col-span-2 rounded-2xl overflow-hidden bg-ink">
                  <div className="h-full flex items-center justify-center p-5">
                    <div className="space-y-2 w-full">
                      <div className="h-2 w-3/4 bg-white/10 rounded-full" />
                      <div className="h-2 w-1/2 bg-white/10 rounded-full" />
                      <div className="mt-4 flex gap-2">
                        <div className="h-8 w-8 rounded-full bg-brand/70 flex items-center justify-center text-white text-xs font-bold">A</div>
                        <div className="h-8 w-8 rounded-full bg-accent/70 flex items-center justify-center text-white text-xs font-bold">B</div>
                        <div className="h-8 w-8 rounded-full bg-success/70 flex items-center justify-center text-white text-xs font-bold">C</div>
                        <div className="h-8 flex-1 bg-white/5 rounded-full flex items-center px-3">
                          <span className="text-[11px] text-white/40 font-medium">+5.000 seller aktif</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Block 3 — mid center */}
                <div className="col-span-1 rounded-2xl bg-accent-light flex items-center justify-center p-4">
                  <div className="text-center">
                    <TrendingUp className="h-6 w-6 text-accent-dark mx-auto mb-2" />
                    <p className="text-sm font-heading font-extrabold text-ink">45K+</p>
                    <p className="text-[10px] text-ink-3 font-medium">Transaksi</p>
                  </div>
                </div>

                {/* Block 4 — mid right */}
                <div className="col-span-1 rounded-2xl bg-brand flex items-center justify-center p-4">
                  <div className="text-center">
                    <ShieldCheck className="h-6 w-6 text-white mx-auto mb-2" />
                    <p className="text-xs font-bold text-white/90">Escrow Aman</p>
                  </div>
                </div>

                {/* Block 5 — bottom left+center */}
                <div className="col-span-2 rounded-2xl bg-white border border-stone-warm p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-brand-light flex items-center justify-center shrink-0">
                    <CheckCircle className="h-5 w-5 text-brand" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">Pembayaran Terverifikasi</p>
                    <p className="text-xs text-ink-4">Midtrans · escrow terjamin</p>
                  </div>
                </div>

                {/* Block 6 — bottom right */}
                <div className="col-span-1 rounded-2xl bg-success/10 flex items-center justify-center p-4">
                  <div className="text-center">
                    <Clock className="h-5 w-5 text-success mx-auto mb-1" />
                    <p className="text-xs font-bold text-success">On-time</p>
                    <p className="text-[10px] text-success">98%</p>
                  </div>
                </div>
              </div>

              {/* Floating badge — tidak floating dengan animasi berputar */}
              <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-[var(--shadow-hover)] border border-stone-warm px-4 py-3 flex items-center gap-3 hidden lg:flex">
                <div className="flex -space-x-2">
                  {['A','B','C'].map(l => (
                    <div key={l} className="h-7 w-7 rounded-full bg-brand/20 border-2 border-white flex items-center justify-center text-[10px] font-bold text-brand">
                      {l}
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">Baru bergabung</p>
                  <p className="text-[11px] text-ink-4">3 seller hari ini</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 2 · KATEGORI
          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="eyebrow mb-2">Telusuri</p>
              <h2 className="text-headline text-ink">Kategori Jasa</h2>
            </div>
            <Link
              to="/services"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark transition-colors"
            >
              Lihat semua <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Horizontal scroll on mobile, grid on desktop */}
          <div className="flex md:grid md:grid-cols-4 lg:grid-cols-6 gap-3 overflow-x-auto pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
            {/* "Semua" button */}
            <button
              onClick={() => navigate('/services')}
              className="flex-none md:flex-auto flex flex-col items-center gap-2.5 p-4 md:p-5 rounded-2xl border-2 border-brand bg-brand-light text-brand group transition-all duration-200 hover:bg-brand hover:text-white min-w-[100px] md:min-w-0"
            >
              <span className="text-2xl">⊕</span>
              <span className="text-xs font-semibold text-center leading-tight whitespace-nowrap">Semua Jasa</span>
            </button>

            {categories.slice(0, 11).map((cat) => (
              <button
                key={cat.id}
                onClick={() => navigate(`/services?category=${cat.slug}`)}
                className="flex-none md:flex-auto flex flex-col items-center gap-2.5 p-4 md:p-5 rounded-2xl border border-stone-warm bg-white group transition-all duration-200 hover:border-brand/40 hover:bg-brand-light hover:shadow-sm min-w-[100px] md:min-w-0"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform duration-200">
                  {cat.icon || CATEGORY_ICONS[cat.slug] || '◆'}
                </span>
                <span className="text-xs font-semibold text-ink-2 group-hover:text-brand text-center leading-tight">
                  {cat.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 3 · JASA UNGGULAN
          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-20 bg-surface-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="eyebrow mb-2 flex items-center gap-2">
                <TrendingUp className="h-3 w-3 text-brand" /> Trending minggu ini
              </p>
              <h2 className="text-headline text-ink">Jasa Paling Diminati</h2>
            </div>
            <Link
              to="/services"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark transition-colors"
            >
              Lihat semua <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoadingServices ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1,2,3].map(i => (
                <div key={i} className="h-64 rounded-2xl bg-stone-warm/40 animate-pulse" />
              ))}
            </div>
          ) : featuredServices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredServices.map(service => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-ink-4">
              <p className="text-sm">Belum ada jasa yang tersedia</p>
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Link to="/services" className="btn-secondary text-sm py-2.5 px-6">
              Lihat semua jasa <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 4 · CARA KERJA — Timeline editorial
          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section id="how-it-works" className="py-20 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-14">
            <p className="eyebrow mb-2">Proses</p>
            <h2 className="text-headline text-ink mb-4">Cara Kerja JASAQ</h2>
            <p className="text-sm text-ink-3 leading-relaxed">
              Sistem escrow kami memastikan buyer aman dan seller mendapatkan pembayaran yang layak setelah pekerjaan selesai.
            </p>
          </div>

          {/* Timeline — lebih editorial, bukan 4 card simetris */}
          <div className="relative">
            {/* Vertical line connector — hanya desktop */}
            <div className="hidden lg:block absolute left-[1.75rem] top-8 bottom-8 w-px bg-stone-warm" />

            <div className="space-y-6 lg:space-y-4">
              {HOW_IT_WORKS.map((step, i) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="flex items-start gap-5 lg:gap-8 group"
                >
                  {/* Step indicator */}
                  <div className={`shrink-0 w-14 h-14 rounded-2xl ${step.color} flex items-center justify-center font-heading font-extrabold text-base relative z-10 transition-transform duration-200 group-hover:scale-105`}>
                    {step.num}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-h-[3.5rem] flex items-start gap-4 p-4 lg:p-5 rounded-2xl border border-stone-warm/60 bg-surface hover:border-brand/30 hover:bg-brand-light/30 transition-all duration-200">
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-ink mb-1">{step.title}</h3>
                      <p className="text-sm text-ink-3 leading-relaxed">{step.desc}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-ink-4 shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 5 · CTA SELLER — Editorial, tidak bergantung gambar Unsplash
          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-20 bg-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            {/* Left: Copy */}
            <div>
              <p className="eyebrow text-white/40 mb-4">Bergabung sebagai Seller</p>
              <h2 className="text-headline text-white mb-5">
                Monetisasi keahlianmu,<br />
                <span className="text-brand">mulai dari sekarang.</span>
              </h2>
              <p className="text-sm text-white/50 leading-relaxed mb-8 max-w-md">
                Jual jasa kreatifmu kepada ribuan buyer aktif di JASAQ. Pembayaran dijamin melalui sistem escrow — kamu bekerja dengan tenang.
              </p>

              <div className="flex flex-col sm:flex-row items-start gap-3">
                <Link to="/register" className="btn-primary px-7 py-3.5 text-sm">
                  Daftar Jadi Seller
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                  className="btn-ghost text-white/60 hover:text-white hover:bg-white/10 text-sm"
                >
                  Pelajari caranya
                </button>
              </div>

              {/* Small guarantees */}
              <div className="mt-10 flex flex-col gap-2.5">
                {[
                  'Gratis mendaftar, tanpa biaya awal',
                  'Komisi platform transparan & kompetitif',
                  'Pencairan dana otomatis setelah order selesai',
                ].map(point => (
                  <div key={point} className="flex items-center gap-2.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
                    <p className="text-sm text-white/50">{point}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Stats grid — editorial, bukan gambar random */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total pendapatan seller', value: 'Rp 2,8M', sub: 'rata-rata per seller/bulan', color: 'bg-brand' },
                { label: 'Seller aktif', value: '5.000+', sub: 'bergabung sejak 2023', color: 'bg-white/5' },
                { label: 'Seller repeat order', value: '87%', sub: 'buyer kembali memesan', color: 'bg-white/5' },
                { label: 'Waktu review jasa', value: '<48 jam', sub: 'moderasi cepat oleh tim', color: 'bg-accent' },
              ].map((s, i) => (
                <div
                  key={i}
                  className={`p-5 rounded-2xl ${s.color} ${s.color === 'bg-brand' || s.color === 'bg-accent' ? 'text-white' : 'text-white border border-white/10'}`}
                >
                  <p className={`text-2xl font-heading font-extrabold mb-1 ${s.color === 'bg-white/5' ? 'text-white' : ''}`}>{s.value}</p>
                  <p className={`text-xs font-medium mb-0.5 ${s.color === 'bg-white/5' ? 'text-white/80' : 'text-white/80'}`}>{s.label}</p>
                  <p className={`text-[11px] ${s.color === 'bg-white/5' ? 'text-white/40' : 'text-white/60'}`}>{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
