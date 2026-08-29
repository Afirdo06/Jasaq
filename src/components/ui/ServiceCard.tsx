import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, ArrowRight, ImageOff } from 'lucide-react';

interface ServiceCardProps {
  service: any;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  const seller = service.seller || {
    name: service.sellerName || 'Seller',
    avatar: service.sellerAvatar || null,
    id: service.seller_id || service.userId,
  };

  const rating = Number(service.ratingAvg || service.average_rating || 0);
  const orders = service.totalOrders || service.completed_orders_count || 0;
  const price = Number(service.price || 0);
  // API mengirim `delivery_days`; sebagian pemanggil sudah memetakannya ke
  // `deliveryTime`. Tanpa cadangan ini, kartu menampilkan "hari" tanpa angka.
  const deliveryDays = Number(service.deliveryTime ?? service.delivery_days ?? 0);

  return (
    <Link
      to={`/services/${service.slug}`}
      className="group flex flex-col bg-white border border-stone-warm rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[var(--shadow-hover)] hover:-translate-y-0.5 hover:border-brand/30"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
        {service.thumbnail ? (
          <img
            src={service.thumbnail}
            alt={service.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-brand-light">
            <ImageOff className="h-8 w-8 text-brand/30" strokeWidth={1.25} />
          </div>
        )}

        {/* Category tag — top left */}
        {service.category?.name && (
          <div className="absolute top-3 left-3">
            <span className="badge-neutral text-[11px] bg-white/90 backdrop-blur-sm border-stone-warm/80">
              {service.category.name}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Seller info */}
        <div className="flex items-center gap-2">
          {seller.avatar ? (
            <img
              src={seller.avatar}
              alt={seller.name}
              className="h-6 w-6 rounded-full object-cover border border-stone-warm"
            />
          ) : (
            <div className="h-6 w-6 rounded-full bg-brand-light flex items-center justify-center text-brand text-[11px] font-bold border border-brand/20">
              {seller.name?.charAt(0)?.toUpperCase() || 'S'}
            </div>
          )}
          <span className="text-xs font-medium text-ink-3 truncate">{seller.name}</span>
          <span className="ml-auto">
            <div className="h-1.5 w-1.5 rounded-full bg-success" title="Online" />
          </span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-ink line-clamp-2 leading-snug group-hover:text-brand transition-colors duration-200 flex-1">
          {service.title}
        </h3>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs text-ink-4 pt-1 border-t border-stone-warm/60">
          {/* Rating */}
          <span className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-ink-2">{rating > 0 ? rating.toFixed(1) : '–'}</span>
            {orders > 0 && <span>({orders})</span>}
          </span>

          {/* Delivery */}
          {deliveryDays > 0 && (
            <span className="flex items-center gap-1 ml-auto">
              <Clock className="h-3 w-3" />
              {deliveryDays} hari
            </span>
          )}
        </div>

        {/* Price */}
        <div className="pt-0.5">
          <p className="text-[11px] text-ink-4 font-medium">Mulai dari</p>
          <p className="text-base font-heading font-extrabold text-ink">
            Rp{price.toLocaleString('id-ID')}
          </p>
        </div>

        {/* Tombol Lihat Detail — komponen wajib pada tiap layanan jasa
            (Perancangan Antarmuka 3.2.4.3). Selalu terlihat, bukan hanya
            saat kursor melewati kartu, agar tetap dapat diakses di perangkat
            sentuh yang tidak punya keadaan hover. */}
        <div className="flex items-center justify-center gap-1.5 min-h-11 rounded-xl border border-brand text-brand text-xs font-bold transition-colors group-hover:bg-brand group-hover:text-white">
          Lihat Detail <ArrowRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </Link>
  );
}
