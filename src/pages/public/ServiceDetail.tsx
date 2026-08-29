import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import { Star, Clock, RotateCcw, ShieldCheck, Heart, Share2, ChevronRight, MessageCircle, MapPin, Calendar, Package, ImageOff } from 'lucide-react';
import { useApp } from '../../App';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'motion/react';
import { serviceService } from '../../services/service.service';
import { toast } from '../../components/ui/Toast';
import { reviewSummaryApi } from '../../api/reviewSummary.api';


export default function ServiceDetail() {
  const { slug } = useParams();
  const { user } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('deskripsi');

  const [service, setService] = useState<any | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string>('');
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (slug) {
      serviceService.getServiceBySlug(slug).then(res => {
        setService(res);
        if (res) setActiveImage(res.thumbnail);
        setIsLoading(false);
      }).catch(() => setIsLoading(false));
    }
  }, [slug]);

  // Only use real images from the API
  const gallery = useMemo(() => {
    if (!service) return [];
    const imgs: string[] = [];
    if (service.thumbnail) imgs.push(service.thumbnail);
    if (Array.isArray(service.gallery)) imgs.push(...service.gallery.filter(Boolean));
    return [...new Set(imgs)]; // unique
  }, [service]);

  const seller = useMemo(() => {
    if (!service || !service.seller) return null;
    return service.seller;
  }, [service]);

  const reviewCount = service?.reviews?.length ?? 0;
  const avgRating = service?.average_rating ? Number(service.average_rating) : 0;
  const completedOrders = service?.completed_orders_count ?? 0;


  // Always fetch rating summary to reflect new ratings after buyer submits review
  const [ratingSummary, setRatingSummary] = useState<{
    average_rating: number;
    total_reviews: number;
  } | null>(null);


  const [isRatingLoading, setIsRatingLoading] = useState(false);


  useEffect(() => {
    if (!service?.id) return;

    let cancelled = false;
    setIsRatingLoading(true);

    reviewSummaryApi
      .fetchRatingSummary(service.id)
      .then((res) => {
        if (cancelled) return;
        setRatingSummary({
          average_rating: Number(res.average_rating) || 0,
          total_reviews: Number(res.total_reviews) || 0,
        });
      })
      .catch(() => {
        if (cancelled) return;
        // keep existing embedded rating data (if any)
        setRatingSummary(null);
      })
      .finally(() => {
        if (cancelled) return;
        setIsRatingLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [service?.id]);

  const displayedAvgRating = ratingSummary ? ratingSummary.average_rating : avgRating;
  const displayedReviewCount = ratingSummary ? ratingSummary.total_reviews : reviewCount;

  const tabs = useMemo(() => [


    { id: 'deskripsi', label: 'Deskripsi' },
    { id: 'seller', label: 'Tentang Seller' },
    {
      id: 'ulasan',
      label: `Ulasan${displayedReviewCount > 0 ? ` (${displayedReviewCount})` : ''}`,
    },
  ], [displayedReviewCount]);



  const handleWishlist = () => {

    const next = !isLiked;
    setIsLiked(next);
    if (next) {
      toast.success('Ditambahkan ke wishlist kamu!');
    } else {
      toast.info('Dihapus dari wishlist.');
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: service?.title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link berhasil disalin ke clipboard!');
      }
    } catch {
      toast.error('Gagal menyalin link.');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-surface min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-4">
              <div className="aspect-video rounded-2xl bg-stone-warm/40 animate-pulse" />
              <div className="h-48 rounded-2xl bg-stone-warm/40 animate-pulse" />
            </div>
            <div className="lg:w-80 h-80 rounded-2xl bg-stone-warm/40 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="bg-surface min-h-screen flex items-center justify-center">
        <div className="text-center py-20">
          <div className="h-16 w-16 bg-surface-2 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package className="h-8 w-8 text-ink-4" />
          </div>
          <h1 className="text-xl font-heading font-bold text-ink mb-2">Jasa Tidak Ditemukan</h1>
          <p className="text-sm text-ink-3 mb-6">Jasa yang kamu cari mungkin sudah tidak tersedia.</p>
          <Link to="/services" className="btn-primary text-sm py-2.5 px-6">
            Kembali ke Jelajahi
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen pb-20">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-stone-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-xs text-ink-4">
          <Link to="/" className="hover:text-brand transition-colors">Beranda</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link to="/services" className="hover:text-brand transition-colors">Jasa</Link>
          {service.category?.name && (
            <>
              <ChevronRight className="h-3 w-3 shrink-0" />
              <Link to={`/services?category=${service.category.slug}`} className="hover:text-brand transition-colors">
                {service.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="text-ink-2 truncate">{service.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── Left column: Media + Content ─────────── */}
          <div className="flex-1 min-w-0 space-y-5">

            {/* Gallery */}
            <div className="bg-white rounded-2xl overflow-hidden border border-stone-warm">
              <div className="relative aspect-video overflow-hidden bg-surface-2">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={service.title}
                    className="w-full h-full object-cover"
                    key={activeImage}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-brand-light">
                    <ImageOff className="h-12 w-12 text-brand/30" strokeWidth={1.25} />
                  </div>
                )}
                {/* Actions */}
                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={handleWishlist}
                    className={clsx(
                      'p-2.5 bg-white/90 backdrop-blur-sm rounded-xl shadow-sm border border-stone-warm/50 transition-all active:scale-95',
                      isLiked ? 'text-red-500 hover:text-red-600' : 'text-ink-3 hover:text-red-500'
                    )}
                    aria-label={isLiked ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}
                  >
                    <Heart className={clsx('h-4 w-4', isLiked && 'fill-current')} />
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2.5 bg-white/90 backdrop-blur-sm rounded-xl shadow-sm border border-stone-warm/50 text-ink-3 hover:text-brand transition-all active:scale-95"
                    aria-label="Bagikan"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Thumbnail strip — only if real gallery exists */}
              {gallery.length > 1 && (
                <div className="p-4 flex gap-3 overflow-x-auto border-t border-stone-warm/60">
                  {gallery.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(img)}
                      className={clsx(
                        'w-16 aspect-square rounded-xl overflow-hidden border-2 shrink-0 transition-all',
                        activeImage === img ? 'border-brand' : 'border-transparent opacity-60 hover:opacity-100'
                      )}
                    >
                      <img src={img} alt={`Gambar ${i + 1}`} loading="lazy" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Stats */}
            <div className="bg-white rounded-2xl p-6 border border-stone-warm">
              {service.category?.name && (
                <Link
                  to={`/services?category=${service.category.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand mb-3 hover:underline"
                >
                  {service.category.name}
                </Link>
              )}
              <h1 className="text-2xl font-heading font-extrabold text-ink leading-snug mb-4">
                {service.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-stone-warm/60 mb-4">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={clsx(
                          'h-4 w-4',
i < Math.ceil(displayedAvgRating) ? 'fill-amber-400 text-amber-400' : 'text-stone-warm'
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-ink">
                    {isRatingLoading ? '...' : displayedAvgRating > 0 ? displayedAvgRating.toFixed(1) : '–'}
                  </span>
                  {displayedReviewCount > 0 && (
                    <span className="text-sm text-ink-4">({displayedReviewCount} ulasan)</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-sm text-ink-3">
                  <Package className="h-4 w-4" />
                  <span>{completedOrders} order selesai</span>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-stone-warm/60 mb-5">
                <div className="flex gap-6">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={clsx(
                        'pb-3 text-sm font-semibold transition-all relative',
                        activeTab === tab.id ? 'text-brand' : 'text-ink-3 hover:text-ink'
                      )}
                    >
                      {tab.label}
                      {activeTab === tab.id && (
                        <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand rounded-full" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab content */}
              <AnimatePresence mode="wait">
                {activeTab === 'deskripsi' && (
                  <motion.div
                    key="deskripsi"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <p className="text-sm text-ink-2 leading-relaxed whitespace-pre-line">
                      {service.description || 'Tidak ada deskripsi tersedia.'}
                    </p>
                    {service.short_description && service.short_description !== service.description && (
                      <p className="text-sm text-ink-3 italic leading-relaxed">{service.short_description}</p>
                    )}
                    {service.tags && service.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {service.tags.map((tag: string) => (
                          <span key={tag} className="badge-neutral">#{tag}</span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'seller' && (
                  <motion.div
                    key="seller"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {seller ? (
                      <div className="flex gap-5">
                        <div className="shrink-0">
                          {seller.avatar ? (
                            <img
                              src={seller.avatar}
                              alt={seller.name}
                              loading="lazy"
                              className="h-16 w-16 rounded-2xl object-cover border border-stone-warm"
                            />
                          ) : (
                            <div className="h-16 w-16 rounded-2xl bg-brand-light flex items-center justify-center text-brand font-bold text-xl border border-brand/20">
                              {seller.name?.charAt(0)?.toUpperCase() || 'S'}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 space-y-2">
                          <div>
                            <h3 className="font-heading font-bold text-ink">{seller.name}</h3>
                            {seller.username && (
                              <p className="text-xs text-ink-3">@{seller.username}</p>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-3 text-xs text-ink-4">
                            {seller.location && (
                              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{seller.location}</span>
                            )}
                            {seller.created_at && (
                              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />
                                Bergabung {new Date(seller.created_at).getFullYear()}
                              </span>
                            )}
                          </div>
                          {seller.bio && (
                            <p className="text-sm text-ink-2 leading-relaxed">{seller.bio}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-ink-4 italic">Informasi seller tidak tersedia.</p>
                    )}
                  </motion.div>
                )}

                {activeTab === 'ulasan' && (
                  <motion.div
                    key="ulasan"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    {service.reviews && service.reviews.length > 0 ? (
                      service.reviews.map((rev: any) => (
                        <div key={rev.id} className="p-4 rounded-2xl bg-surface-2 border border-stone-warm/60 space-y-3">
                          <div className="flex items-start justify-between gap-3">

                            <div className="flex items-center gap-3">
                              {rev.buyer?.avatar ? (
                                <img src={rev.buyer.avatar} alt={rev.buyer.name} loading="lazy" className="h-9 w-9 rounded-full object-cover border border-stone-warm" />
                              ) : (
                                <div className="h-9 w-9 rounded-full bg-brand-light flex items-center justify-center text-brand text-sm font-bold">
                                  {rev.buyer?.name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                              )}
                              <div>
                                <p className="text-sm font-semibold text-ink">{rev.buyer?.name || 'Pembeli'}</p>
                                <div className="flex items-center gap-0.5 mt-0.5">
                                  {Array.from({ length: 5 }).map((_, j) => (
                                    <Star key={j} className={clsx('h-3 w-3', j < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-warm')} />
                                  ))}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-ink-4 shrink-0">
                              {new Date(rev.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                          {rev.comment && (
                            <p className="text-sm text-ink-2 leading-relaxed">{rev.comment}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="py-12 text-center border border-dashed border-stone-warm rounded-2xl">
                        <Star className="h-8 w-8 text-ink-4 mx-auto mb-2" />
                        <p className="text-sm text-ink-4">Belum ada ulasan untuk jasa ini.</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Right column: Order sidebar ───────────── */}
          <div className="lg:w-80 xl:w-96">
            <div className="bg-white rounded-2xl border border-stone-warm shadow-[var(--shadow-card)] sticky top-20">
              {/* Price */}
              <div className="p-6 border-b border-stone-warm/60">
                <p className="text-xs font-semibold text-ink-4 uppercase tracking-wider mb-1">Harga Paket</p>
                <p className="text-3xl font-heading font-extrabold text-ink">
                  Rp {Number(service.price).toLocaleString('id-ID')}
                </p>
              </div>

              {/* Package details */}
              <div className="px-6 py-4 space-y-3 border-b border-stone-warm/60">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-ink-3">
                    <Clock className="h-4 w-4 text-brand" />
                    Estimasi Pengerjaan
                  </span>
                  <span className="font-semibold text-ink">{Number(service.deliveryTime ?? service.delivery_days ?? 0)} Hari</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-ink-3">
                    <RotateCcw className="h-4 w-4 text-brand" />
                    Jumlah Revisi
                  </span>
                  <span className="font-semibold text-ink">{Number(service.revision ?? service.revision_limit ?? 0)} Kali</span>
                </div>
              </div>

              {/* CTA */}
              <div className="p-6 space-y-3">
                {user && String(user.id) === String(seller?.id) ? (
                  <Link
                    to="/seller/services"
                    className="w-full btn-primary py-3.5 text-sm flex items-center justify-center gap-2"
                  >
                    Ini Jasa Anda — Kelola di Sini
                  </Link>
                ) : (
                  /* Dua tombol terpisah sesuai komponen no. 8 (Chat Seller) dan
                     no. 9 (Pesan Jasa) pada Perancangan Antarmuka 3.2.4.4. */
                  <div className="space-y-2.5">
                    <button
                      onClick={() => {
                        if (!user) {
                          navigate('/login');
                          return;
                        }
                        navigate(`/checkout/${service.id}`);
                      }}
                      className="w-full btn-primary py-3.5 text-sm"
                    >
                      <Package className="h-4 w-4" />
                      Pesan Jasa
                    </button>
                    <button
                      onClick={() => {
                        if (!user) {
                          navigate('/login');
                          return;
                        }
                        navigate(`/chat/${seller?.id}?serviceId=${service.id}`);
                      }}
                      className="w-full btn-secondary py-3.5 text-sm"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Chat Seller
                    </button>
                  </div>
                )}

                {!user && (
                  <p className="text-center text-xs text-ink-4">
                    <Link to="/login" className="text-brand font-semibold hover:underline">Masuk</Link>
                    {' '}terlebih dahulu untuk memesan.
                  </p>
                )}

                {/* Escrow info */}
                <div className="mt-4 p-3.5 bg-brand-light rounded-xl border border-brand/15">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-brand shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-brand mb-1">Garansi Escrow JASAQ</p>
                      <p className="text-xs text-ink-2 leading-relaxed">
                        Dana kamu tersimpan aman. Diteruskan ke seller hanya setelah kamu konfirmasi hasil pekerjaan.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Flow steps */}
                <div className="mt-2 space-y-2">
                  {[
                    'Chat & kirim spesifikasi ke Seller',
                    'Bayar — dana masuk ke Escrow JASAQ',
                    'Seller kerjakan & kirim hasil',
                    'Konfirmasi → dana cair ke Seller',
                  ].map((step, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-xs text-ink-3">
                      <div className="h-5 w-5 rounded-full bg-surface-2 border border-stone-warm flex items-center justify-center text-[11px] font-bold text-ink-3 shrink-0">
                        {i + 1}
                      </div>
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
