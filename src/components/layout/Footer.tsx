import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="text-2xl font-heading font-bold text-brand">JASAQ</Link>
            <p className="text-slate-500 text-sm leading-relaxed">
              JASAQ adalah platform marketplace jasa terpercaya yang mempertemukan talenta terbaik dengan kebutuhan bisnis Anda.
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-2 bg-slate-100 rounded-full text-slate-400 hover:text-brand transition-all"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="p-2 bg-slate-100 rounded-full text-slate-400 hover:text-brand transition-all"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="p-2 bg-slate-100 rounded-full text-slate-400 hover:text-brand transition-all"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="p-2 bg-slate-100 rounded-full text-slate-400 hover:text-brand transition-all"><Linkedin className="h-5 w-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-slate-900 mb-6">Tentang JASAQ</h4>
            <ul className="space-y-4 text-sm text-slate-600">
              <li><Link to="/about" className="hover:text-brand transition-all">Tentang Kami</Link></li>
              <li><Link to="/how-it-works" className="hover:text-brand transition-all">Cara Kerja</Link></li>
              <li><Link to="/faq" className="hover:text-brand transition-all">Pertanyaan Umum (FAQ)</Link></li>
              <li><Link to="/contact" className="hover:text-brand transition-all">Hubungi Kami</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-heading font-bold text-slate-900 mb-6">Kategori Populer</h4>
            <ul className="space-y-4 text-sm text-slate-600">
              <li><Link to="/services?category=desain-grafis" className="hover:text-brand transition-all">Desain Grafis</Link></li>
              <li><Link to="/services?category=edit-video" className="hover:text-brand transition-all">Edit Video</Link></li>
              <li><Link to="/services?category=pembuatan-website" className="hover:text-brand transition-all">Pembuatan Website</Link></li>
              <li><Link to="/services?category=fotografi" className="hover:text-brand transition-all">Fotografi</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-heading font-bold text-slate-900 mb-6">Berlangganan</h4>
            <p className="text-sm text-slate-500 mb-4">Dapatkan info jasa terbaru dan promo menarik langsung di email Anda.</p>
            <form className="flex gap-2">
              <input 
                type="email" 
                placeholder="Email Anda" 
                className="flex-1 bg-slate-100 border-transparent rounded-lg px-4 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
              />
              <button className="bg-brand text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-dark transition-all">Ikuti</button>
            </form>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-400">© 2026 JASAQ. Hak Cipta Dilindungi Undang-Undang.</p>
          <div className="flex gap-6 text-xs text-slate-400">
            <a href="#" className="hover:text-brand">Ketentuan Layanan</a>
            <a href="#" className="hover:text-brand">Kebijakan Privasi</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
