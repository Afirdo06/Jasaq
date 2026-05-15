import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, MessageSquare, ArrowRight } from 'lucide-react';
import { Service, User } from '../../types';
import { MOCK_USERS } from '../../lib/mockData';

interface ServiceCardProps {
  service: Service;
  key?: string | number;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  // Find seller info for display
  const serviceUserId = service.userId || (service as any).sellerId;
  const mockSeller = MOCK_USERS.find(u => u.id === serviceUserId);
  
  const seller = mockSeller || {
    name: (service as any).sellerName || 'Seller',
    avatar: (service as any).sellerAvatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100',
    id: serviceUserId
  };

  return (
    <Link 
      to={`/services/${service.slug}`} 
      className="card-premium group flex flex-col h-full overflow-hidden bg-white hover:ring-1 hover:ring-brand/20 transition-all duration-500"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/11] overflow-hidden">
        <img 
          src={service.thumbnail} 
          alt={service.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500"></div>
        
        {/* Floating Tags */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
           <span className="px-2 py-0.5 bg-black/50 backdrop-blur-md text-white text-[10px] font-black rounded uppercase tracking-widest">
             Top Rated
           </span>
        </div>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-3 right-3 bg-white px-3 py-1.5 rounded-xl shadow-lg border border-slate-100 transform translate-y-10 group-hover:translate-y-0 transition-transform duration-500 delay-75">
           <p className="text-[9px] text-slate-400 font-black uppercase tracking-tight leading-none">Mulai dari</p>
           <p className="text-brand font-black text-sm">
             Rp{service.price.toLocaleString('id-ID')}
           </p>
        </div>

        {/* Seller Compact Info on Thumbnail */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <div className="relative group/seller">
            <img 
              src={seller?.avatar} 
              alt={seller?.name} 
              className="w-7 h-7 rounded-full border-2 border-white shadow-sm object-cover"
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-white text-[11px] font-bold drop-shadow-md truncate max-w-[100px] leading-tight">{seller?.name}</span>
            <span className="text-white/70 text-[9px] drop-shadow-md leading-none uppercase tracking-widest font-medium">Verified Seller</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col gap-3">
        <h3 className="font-heading font-black text-slate-900 line-clamp-2 leading-tight group-hover:text-brand transition-colors text-lg tracking-tight">
          {service.title}
        </h3>
        
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-1.5 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100/50">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="text-xs font-black text-amber-900">{service.ratingAvg.toFixed(1)}</span>
            <span className="text-[10px] text-amber-600 font-bold">({service.totalOrders})</span>
          </div>

          <div className="flex items-center gap-1 text-slate-400">
            <Clock className="h-3 w-3" />
            <span className="text-[10px] font-bold uppercase tracking-wider">{service.deliveryTime} Hari</span>
          </div>

          <div className="flex gap-2">
            <span 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.location.href = `/chat/${seller.id}`;
              }}
              className="p-2 bg-slate-50 text-slate-400 hover:text-brand hover:bg-brand/5 rounded-xl transition-all cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
