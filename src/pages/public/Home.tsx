import { motion } from 'motion/react';
import {
  Search, ArrowRight, ShieldCheck, ChevronRight, CheckCircle,
  Palette, Code2, Video, PenLine, Megaphone, Music, Cpu, Briefcase, Camera, Bot,
  Shapes, LayoutGrid,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { categoryApi } from '../../api/category.api';
import ServiceCard from '../../components/ui/ServiceCard';
import { serviceService } from '../../services/service.service';

const POPULAR_SEARCHES = ['Desain Logo', 'Landing Page', 'Edit Video', 'Translate Inggris', 'Toko Online'];

// Ikon kategori digambar sebagai SVG, bukan emoji. Kolom `icon` di basis data
// masih menyimpan emoji dari data awal, tetapi emoji tidak dipakai sebagai ikon
// antarmuka karena tampilannya berbeda-beda di tiap sistem operasi dan tidak
// dapat diwarnai mengikuti tema. Kategori yang belum terpetakan memakai Shapes.
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'desain-grafis': Palette,
  'pengembangan-web': Code2,
  'video-animasi': Video,
  'penulisan-konten': PenLine,
  'pemasaran-digital': Megaphone,
  'musik-audio': Music,
  'pemrograman-tech': Cpu,
  'bisnis-konsultasi': Briefcase,
  'foto-editing': Camera,
  'ai-machine-learning': Bot,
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
          SECTION 1 · BANNER + PENCARIAN
          Komponen P03 no. 3 (form pencarian) dan no. 4 (banner/hero)
          pada Perancangan Antarmuka 3.2.4.3.
          ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="bg-surface-2 border-b border-stone-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-2xl bg-ink p-6 md:p-9"
          >
            <div className="absolute inset-0 bg-lines opacity-40 pointer-events-none" />

            <div className="relative flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent mb-3">
                  Marketplace Jasa Digital
                </p>
                <h1 className="font-heading font-extrabold text-white text-3xl md:text-4xl leading-tight mb-3">
                  Bayar setelah kamu puas<span className="text-accent">.</span>
                </h1>
                <p className="text-sm md:text-[15px] text-white/60 leading-relaxed max-w-lg">
                  Dana pembayaranmu ditahan sistem dan baru diteruskan ke seller setelah kamu
                  menyetujui hasil pekerjaannya.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 lg:w-64 shrink-0">
                <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.07] px-3.5 py-2.5">
                  <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
                  <span className="text-xs font-medium text-white/85">Dana ditahan sistem</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.07] px-3.5 py-2.5">
                  <CheckCircle className="h-4 w-4 text-accent shrink-0" />
                  <span className="text-xs font-medium text-white/85">Seller diperiksa admin</span>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mt-6 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
              <input
                type="text"
                id="hero-search"
                placeholder="Cari jasa yang kamu butuhkan..."
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-stone-warm rounded-xl text-sm font-medium text-ink placeholder:text-ink-4 outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15 transition-all"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <button onClick={handleSearch} className="btn-primary px-6 py-3.5 text-sm shrink-0">
              Cari Sekarang
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-4 font-medium">Sering dicari:</span>
            {POPULAR_SEARCHES.map(tag => (
              <button
                key={tag}
                onClick={() => navigate(`/services?search=${encodeURIComponent(tag)}`)}
                className="text-xs text-ink-2 font-medium border border-stone-warm bg-white px-3 py-1.5 rounded-full hover:border-brand hover:text-brand hover:bg-brand-light transition-all duration-200"
              >
                {tag}
              </button>
            ))}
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
              <LayoutGrid className="h-5 w-5" />
              <span className="text-xs font-semibold text-center leading-tight whitespace-nowrap">Semua Jasa</span>
            </button>

            {categories.slice(0, 11).map((cat) => {
              const Icon = CATEGORY_ICONS[cat.slug] ?? Shapes;
              return (
                <button
                  key={cat.id}
                  onClick={() => navigate(`/services?category=${cat.slug}`)}
                  className="flex-none md:flex-auto flex flex-col items-center gap-2.5 p-4 md:p-5 rounded-2xl border border-stone-warm bg-white group transition-all duration-200 hover:border-brand/40 hover:bg-brand-light hover:shadow-sm min-w-[100px] md:min-w-0"
                >
                  <Icon className="h-5 w-5 text-brand group-hover:scale-110 transition-transform duration-200" />
                  <span className="text-xs font-semibold text-ink-2 group-hover:text-brand text-center leading-tight">
                    {cat.name}
                  </span>
                </button>
              );
            })}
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
              <p className="eyebrow mb-2">Katalog</p>
              <h2 className="text-headline text-ink">Jasa Terbaru</h2>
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

            {/* Right: langkah menjadi Seller.
                Sebelumnya bagian ini berisi statistik (pendapatan rata-rata,
                jumlah seller, persentase repeat order) yang tidak pernah
                dihitung dari basis data mana pun, sehingga diganti dengan
                tahapan yang memang dijalankan sistem. */}
            <div className="flex flex-col gap-3">
              {[
                { n: '01', title: 'Ajukan verifikasi identitas', desc: 'Unggah KTP, foto diri bersama KTP, dan buku tabungan.' },
                { n: '02', title: 'Tunggu persetujuan Admin', desc: 'Admin memeriksa kesesuaian dokumen dengan data yang diisi.' },
                { n: '03', title: 'Pasang jasa pertamamu', desc: 'Jasa tayang di katalog setelah lolos moderasi Admin.' },
                { n: '04', title: 'Dana cair setelah selesai', desc: 'Buyer mengonfirmasi hasil, lalu Admin memproses pencairan.' },
              ].map((s) => (
                <div
                  key={s.n}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10"
                >
                  <span className="font-heading font-extrabold text-sm text-accent shrink-0 pt-0.5">{s.n}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white mb-0.5">{s.title}</p>
                    <p className="text-xs text-white/50 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
