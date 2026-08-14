import { Link } from 'react-router-dom';
import { Instagram, Linkedin, Twitter, Youtube, ArrowRight, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from '../ui/Toast';

const soon = (e: React.MouseEvent) => {
  e.preventDefault();
  toast.info('Halaman ini akan segera tersedia.');
};

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // Simulate subscribe
    setSubscribed(true);
    setEmail('');
    toast.success('Berhasil! Cek inbox email kamu.');
  };

  return (
    <footer className="bg-ink text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">

          {/* Brand column — lebih lebar */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
                  <path d="M9 2V9M9 9L15 5.5M9 9L3 5.5" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-xl font-heading font-extrabold text-white tracking-tight">JASAQ</span>
            </Link>

            <p className="text-sm text-white/50 leading-relaxed max-w-xs">
              Platform jasa digital terpercaya yang menghubungkan kreator berbakat dengan bisnis yang membutuhkan keahlian mereka.
            </p>

            {/* Newsletter */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-white/70 uppercase tracking-widest">Newsletter</p>
              {subscribed ? (
                <p className="text-sm text-success font-semibold flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4" /> Kamu sudah terdaftar!
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <input
                    type="email"
                    placeholder="email@kamu.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 min-w-0 bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand/70 transition-colors"
                  />
                  <button type="submit" className="shrink-0 p-2.5 bg-brand rounded-xl hover:bg-brand-dark transition-colors" aria-label="Subscribe">
                    <ArrowRight className="h-4 w-4 text-white" />
                  </button>
                </form>
              )}
            </div>

            {/* Socials */}
            <div className="flex items-center gap-2">
              {[
                { href: '#', icon: <Instagram className="h-4 w-4" />, label: 'Instagram' },
                { href: '#', icon: <Linkedin className="h-4 w-4" />, label: 'LinkedIn' },
                { href: '#', icon: <Twitter className="h-4 w-4" />, label: 'Twitter' },
                { href: '#', icon: <Youtube className="h-4 w-4" />, label: 'YouTube' },
              ].map(s => (
                <a
                  key={s.label}
                  href={s.href}
                  onClick={soon}
                  aria-label={s.label}
                  className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links columns */}
          {[
            {
              title: 'Platform',
              links: [
                { label: 'Jelajahi Jasa', to: '/services' },
                { label: 'Cara Kerja', to: '/#how-it-works' },
                { label: 'Daftar Seller', to: '/register' },
                { label: 'Harga & Paket', href: '#', soon: true },
              ]
            },
            {
              title: 'Kategori',
              links: [
                { label: 'Desain Grafis', to: '/services?category=desain-grafis' },
                { label: 'Edit Video', to: '/services?category=edit-video' },
                { label: 'Pembuatan Website', to: '/services?category=pembuatan-website' },
                { label: 'Penulisan Konten', to: '/services?category=penulisan-konten' },
              ]
            },
            {
              title: 'Bantuan',
              links: [
                { label: 'Tentang Kami', href: '#', soon: true },
                { label: 'FAQ', href: '#', soon: true },
                { label: 'Hubungi Kami', href: '#', soon: true },
                { label: 'Kebijakan Privasi', href: '#', soon: true },
              ]
            }
          ].map(col => (
            <div key={col.title}>
              <h4 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-5">{col.title}</h4>
              <ul className="space-y-3">
                {col.links.map(link => (
                  <li key={link.label}>
                    {'to' in link && link.to ? (
                      <Link
                        to={link.to}
                        className="text-sm text-white/60 hover:text-white transition-colors duration-200"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href || '#'}
                        onClick={link.soon ? soon : undefined}
                        className="text-sm text-white/60 hover:text-white transition-colors duration-200"
                      >
                        {link.label}
                        {link.soon && (
                          <span className="ml-2 text-[10px] font-semibold bg-white/10 text-white/50 px-1.5 py-0.5 rounded-full">Segera</span>
                        )}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom row */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/30">
            © 2026 JASAQ. Dibuat di Indonesia.
          </p>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs text-white/30 font-medium">Semua sistem berjalan normal</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
