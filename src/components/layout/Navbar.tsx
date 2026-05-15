import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, MessageSquare, User, LogOut, Menu, X, Rocket } from 'lucide-react';
import { useState, FormEvent } from 'react';
import { useApp } from '../../App';
import { clsx } from 'clsx';

export default function Navbar() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const notifications = JSON.parse(localStorage.getItem('jasaq_notifications') || '[]').filter((n: any) => n.userId === user?.id);
  const unreadNotifs = notifications.filter((n: any) => !n.read).length;

  const markAllRead = () => {
    const allNotifs = JSON.parse(localStorage.getItem('jasaq_notifications') || '[]');
    const updated = allNotifs.map((n: any) => n.userId === user?.id ? { ...n, read: true } : n);
    localStorage.setItem('jasaq_notifications', JSON.stringify(updated));
    setIsNotifOpen(false);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <nav className="glass sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Logo */}
          <div className="flex items-center gap-10">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center rotate-3 group-hover:rotate-12 transition-transform shadow-lg shadow-brand/20">
                 <Rocket className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-heading font-black text-slate-900 tracking-tighter group-hover:text-brand transition-colors">JASAQ</span>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
              <Link to="/services" className="hover:text-brand transition-colors relative group/link">
                Jelajahi
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand transition-all group-hover/link:w-full"></span>
              </Link>
              <Link to="/#how-it-works" className="hover:text-brand transition-colors relative group/link">
                Cara Kerja
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand transition-all group-hover/link:w-full"></span>
              </Link>
            </div>
          </div>

          {/* Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-sm mx-10">
            <form onSubmit={handleSearch} className="relative w-full group">
              <input
                type="text"
                placeholder="Apa yang Anda butuhkan hari ini?"
                className="w-full pl-12 pr-4 py-2.5 bg-slate-100/50 border border-transparent focus:bg-white focus:ring-2 focus:ring-brand focus:border-transparent rounded-2xl text-xs font-bold transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-4 top-3 h-4 w-4 text-slate-400 group-focus-within:text-brand transition-colors" />
            </form>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-5">
            {!user ? (
              <>
                <Link to="/login" className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-brand transition-colors hidden sm:block">Masuk</Link>
                <Link to="/register" className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl transition-all active:scale-95">Daftar</Link>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2 relative">
                  <button 
                    onClick={() => setIsNotifOpen(!isNotifOpen)}
                    className="p-2.5 text-slate-500 hover:text-brand hover:bg-brand/5 rounded-xl transition-all relative"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadNotifs > 0 && (
                      <span className="absolute top-2.5 right-2.5 h-4 w-4 bg-red-500 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-white">
                        {unreadNotifs}
                      </span>
                    )}
                  </button>

                  {isNotifOpen && (
                    <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2">
                       <div className="px-5 py-4 border-b border-slate-50 flex items-center justify-between">
                         <h4 className="font-black text-sm text-slate-900">Notifikasi</h4>
                         <button onClick={markAllRead} className="text-[10px] font-black text-brand uppercase tracking-widest hover:underline">Tandai Dibaca</button>
                       </div>
                       <div className="max-h-96 overflow-y-auto">
                         {notifications.length > 0 ? notifications.map((n: any) => (
                           <div key={n.id} className={clsx("p-4 border-b border-slate-50 last:border-0", !n.read && "bg-brand/5")}>
                             <p className="text-xs font-black text-slate-900 mb-0.5">{n.title}</p>
                             <p className="text-[11px] text-slate-500 leading-tight mb-1">{n.message}</p>
                             <p className="text-[9px] text-slate-400 font-bold">{new Date(n.createdAt).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                           </div>
                         )) : (
                           <div className="p-8 text-center text-slate-400 italic text-xs">Tidak ada notifikasi baru</div>
                         )}
                       </div>
                    </div>
                  )}

                  <Link to={`/${user.role}/messages`} className="p-2.5 text-slate-500 hover:text-brand hover:bg-brand/5 rounded-xl transition-all relative">
                    <MessageSquare className="h-5 w-5" />
                    <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-brand rounded-full border-2 border-white"></span>
                  </Link>
                </div>
                
                {/* User Dropdown Profile */}
                <div className="relative group/user">
                  <button className="flex items-center gap-3 p-1.5 pr-4 rounded-2xl border border-slate-100 hover:border-brand/30 hover:bg-white/50 transition-all">
                    <div className="relative">
                      <img src={user.avatar} alt="Avatar" className="h-9 w-9 rounded-xl border border-slate-200 shadow-sm object-cover" />
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div className="text-left hidden md:block">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{user.role}</p>
                      <p className="text-xs font-black text-slate-900 leading-none truncate max-w-[100px]">{user.name.split(' ')[0]}</p>
                    </div>
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-3 hidden group-hover/user:block animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
                    <div className="px-5 py-3 border-b border-slate-50 mb-2 bg-slate-50/50">
                      <p className="text-[9px] text-slate-400 uppercase tracking-widest font-black mb-1">Signed in as</p>
                      <p className="text-sm font-black text-slate-900 truncate">{user.name}</p>
                      <p className="text-[10px] font-medium text-slate-500 truncate">{user.email}</p>
                    </div>
                    <div className="px-2 space-y-1">
                      <Link to={`/${user.role}/dashboard`} className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-brand hover:text-white rounded-xl transition-colors">
                        Panel Kendali
                      </Link>
                      <Link to="/profile/edit" className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-brand/5 hover:text-brand rounded-xl transition-colors">
                        Pengaturan Profil
                      </Link>
                      <div className="h-px bg-slate-100 my-2 mx-4"></div>
                      <button 
                        onClick={logout}
                        className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <LogOut className="h-4 w-4" /> Keluar Akun
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button className="md:hidden p-2 text-slate-900 bg-slate-100 rounded-xl" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden glass border-t border-slate-100 px-6 py-8 animate-in slide-in-from-top duration-300">
          <form onSubmit={handleSearch} className="mb-8 relative group">
            <input
              type="text"
              placeholder="Cari jasa..."
              className="w-full pl-12 pr-4 py-4 bg-slate-100 rounded-2xl text-sm font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-4 top-4.5 h-5 w-5 text-slate-400" />
          </form>
          <div className="space-y-4">
            <Link to="/services" className="block py-2 text-slate-900 font-black uppercase tracking-widest text-sm">Jelajahi</Link>
            <Link to="/#how-it-works" className="block py-2 text-slate-900 font-black uppercase tracking-widest text-sm">Cara Kerja</Link>
            {!user && (
              <div className="pt-8 border-t border-slate-100 flex flex-col gap-3">
                <Link to="/login" className="text-center py-4 text-slate-900 font-black uppercase tracking-widest text-sm border border-slate-200 rounded-2xl">Masuk</Link>
                <Link to="/register" className="bg-brand text-white text-center py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-brand/20">Daftar</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
