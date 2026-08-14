import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Bell, MessageSquare, User, LogOut, Menu, X } from 'lucide-react';
import { useState, FormEvent, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { clsx } from 'clsx';
import { notificationService } from '../../services/notification.service';

export default function Navbar() {
  const { user, logout, isLoading } = useApp();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const handleHowItWorksClick = () => {
    const isHome = location.pathname === '/' || location.pathname === '/home';
    if (isHome) {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    }
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!user || isLoading) {
      setNotifications([]); setUnreadNotifs(0);
      return;
    }

    const fetchNotifs = async () => {
      try {
        const list = await notificationService.listNotifications();
        setNotifications(list);
        setUnreadNotifs(list.filter((n: any) => !n.is_read).length);
      } catch {
        setNotifications([]); setUnreadNotifs(0);
      }
    };

    // Poll so the bell badge updates proactively (payment received, work delivered,
    // revision requested, etc.) instead of only refreshing once the dropdown is opened.
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 20000);
    return () => clearInterval(interval);
  }, [user, isLoading]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!notifRef.current?.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    if (!user) return;
    try { await notificationService.markAllRead(); } catch { /* ignore */ }
    setIsNotifOpen(false);
    setUnreadNotifs(0);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery)}`);
      setIsMenuOpen(false);
    }
  };

  return (
    <nav className={clsx(
      'sticky top-0 z-50 transition-all duration-300',
      isScrolled
        ? 'bg-white/90 backdrop-blur-xl border-b border-stone-warm shadow-sm'
        : 'bg-white border-b border-stone-warm/50'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">

          {/* ── Logo ──────────────────────────────── */}
          <div className="flex items-center gap-8 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group" aria-label="JASAQ Home">
              {/* Logotype mark */}
              <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center shadow-[0_2px_8px_rgba(79,70,229,0.35)] group-hover:shadow-[0_4px_12px_rgba(79,70,229,0.45)] transition-shadow">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
                  <path d="M9 2V9M9 9L15 5.5M9 9L3 5.5" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-xl font-heading font-extrabold text-ink tracking-tight group-hover:text-brand transition-colors duration-200">
                JASAQ
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              <Link
                to="/services"
                className="text-sm font-semibold text-ink-2 hover:text-brand transition-colors duration-200 relative group/l"
              >
                Jelajahi Jasa
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-brand rounded-full transition-all duration-300 group-hover/l:w-full" />
              </Link>
              <button
                onClick={handleHowItWorksClick}
                className="text-sm font-semibold text-ink-2 hover:text-brand transition-colors duration-200 relative group/l"
              >
                Cara Kerja
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-brand rounded-full transition-all duration-300 group-hover/l:w-full" />
              </button>
            </div>
          </div>

          {/* ── Search Bar ────────────────────────── */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xs relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 group-focus-within:text-brand transition-colors pointer-events-none" />
            <input
              type="text"
              placeholder="Cari desain, video, website..."
              className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-stone-warm rounded-xl text-sm font-medium text-ink placeholder:text-ink-4 transition-all duration-200 outline-none focus:bg-white focus:border-brand/50 focus:ring-2 focus:ring-brand/15"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Cari jasa"
            />
          </form>

          {/* ── Right Actions ─────────────────────── */}
          <div className="flex items-center gap-2 shrink-0">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex text-sm font-semibold text-ink-2 hover:text-brand px-4 py-2 rounded-xl transition-colors duration-200"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-sm px-5 py-2.5"
                >
                  Daftar Gratis
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                {/* Notification */}
                <div className="relative hidden sm:block" ref={notifRef}>
                  <button
                    onClick={() => setIsNotifOpen(!isNotifOpen)}
                    className="relative p-2 text-ink-3 hover:text-brand hover:bg-brand-light rounded-xl transition-all duration-200"
                    aria-label="Notifikasi"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadNotifs > 0 && (
                      <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-accent rounded-full border-2 border-white" />
                    )}
                  </button>

                  {isNotifOpen && (
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-[var(--shadow-strong)] border border-stone-warm overflow-hidden z-50">
                      <div className="px-5 py-3.5 border-b border-stone-warm/60 flex items-center justify-between">
                        <h4 className="font-semibold text-sm text-ink">Notifikasi</h4>
                        {unreadNotifs > 0 && (
                          <button onClick={markAllRead} className="text-xs font-semibold text-brand hover:underline">
                            Tandai Dibaca
                          </button>
                        )}
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-stone-warm/40">
                        {notifications.length > 0 ? notifications.map((n: any) => (
                          <div key={n.id} className={clsx('px-5 py-3.5 transition-colors hover:bg-surface', !n.read && 'bg-brand-light/50')}>
                            <p className="text-sm font-semibold text-ink mb-0.5">{n.title}</p>
                            <p className="text-xs text-ink-3 leading-snug">{n.message}</p>
                            <p className="text-[11px] text-ink-4 mt-1.5">
                              {new Date(n.createdAt).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        )) : (
                          <div className="py-10 text-center text-ink-4 text-sm">
                            <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            <p>Belum ada notifikasi</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Messages */}
                <Link
                  to={`/${user.role}/messages`}
                  className="hidden sm:flex relative p-2 text-ink-3 hover:text-brand hover:bg-brand-light rounded-xl transition-all duration-200"
                  aria-label="Pesan"
                >
                  <MessageSquare className="h-5 w-5" />
                </Link>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(p => !p)}
                    className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-stone-warm hover:border-brand/40 hover:bg-surface transition-all duration-200"
                    aria-expanded={isProfileOpen}
                    aria-haspopup="true"
                  >
                    <div className="relative">
                      <div className="h-7 w-7 rounded-lg bg-brand-light flex items-center justify-center text-brand font-bold text-sm">
                        {user.name?.charAt(0)?.toUpperCase() || <User className="h-4 w-4" />}
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-success border-2 border-white rounded-full" />
                    </div>
                    <span className="hidden md:block text-sm font-semibold text-ink truncate max-w-[80px]">
                      {user.name?.split(' ')[0]}
                    </span>
                  </button>

                  {isProfileOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                      <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-[var(--shadow-strong)] border border-stone-warm py-2 z-50">
                        <div className="px-4 py-3 border-b border-stone-warm/60 mb-1">
                          <p className="text-xs text-ink-4 font-medium capitalize">{user.role}</p>
                          <p className="text-sm font-semibold text-ink truncate">{user.name}</p>
                          <p className="text-xs text-ink-3 truncate">@{user.username}</p>
                        </div>
                        <div className="px-2 space-y-0.5">
                          <Link
                            to={`/${user.role}/dashboard`}
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-ink rounded-xl hover:bg-brand hover:text-white transition-colors"
                          >
                            Panel Kendali
                          </Link>
                          <Link
                            to="/profile"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-ink-2 rounded-xl hover:bg-surface-2 hover:text-ink transition-colors"
                          >
                            Pengaturan Profil
                          </Link>

                          <div className="h-px bg-stone-warm mx-2 my-1" />
                          <button
                            onClick={() => { setIsProfileOpen(false); logout(); }}
                            className="w-full text-left flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-danger rounded-xl hover:bg-red-50 transition-colors"
                          >
                            <LogOut className="h-4 w-4" /> Keluar Akun
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 text-ink rounded-xl hover:bg-surface-2 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Menu"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Menu ──────────────────────────── */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-stone-warm px-4 py-5 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4" />
            <input
              type="text"
              placeholder="Cari jasa..."
              className="input-field pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <nav className="space-y-1">
            <Link
              to="/services"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-ink rounded-xl hover:bg-surface-2 transition-colors"
            >
              Jelajahi Jasa
            </Link>
            <button
              onClick={() => { setIsMenuOpen(false); handleHowItWorksClick(); }}
              className="w-full text-left flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-ink rounded-xl hover:bg-surface-2 transition-colors"
            >
              Cara Kerja
            </button>
          </nav>

          {!user && (
            <div className="pt-3 border-t border-stone-warm flex flex-col gap-2">
              <Link to="/login" onClick={() => setIsMenuOpen(false)} className="btn-secondary w-full text-center text-sm py-3">
                Masuk
              </Link>
              <Link to="/register" onClick={() => setIsMenuOpen(false)} className="btn-primary w-full text-center text-sm py-3">
                Daftar Gratis
              </Link>
            </div>
          )}

          {user && (
            <div className="pt-3 border-t border-stone-warm space-y-1">
              <Link to={`/${user.role}/dashboard`} onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-ink rounded-xl hover:bg-surface-2 transition-colors">
                Panel Kendali
              </Link>
              <Link to={`/${user.role}/messages`} onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-ink-2 rounded-xl hover:bg-surface-2 transition-colors">
                Pesan
              </Link>
              <button onClick={() => { setIsMenuOpen(false); logout(); }} className="w-full text-left flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-danger rounded-xl hover:bg-red-50 transition-colors">
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
