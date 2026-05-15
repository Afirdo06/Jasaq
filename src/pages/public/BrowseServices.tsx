import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, ChevronDown, LayoutGrid, List, Search as SearchIcon, X } from 'lucide-react';
import { CATEGORIES, SERVICES } from '../../lib/mockData';
import ServiceCard from '../../components/ui/ServiceCard';
import { clsx } from 'clsx';

export default function BrowseServices() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Filter States
  const currentCategory = searchParams.get('category') || 'all';
  const currentSearch = searchParams.get('search') || '';
  const currentSort = searchParams.get('sort') || 'relevant';

  // Computed Data
  const filteredServices = useMemo(() => {
    // Merge mock services with local services from localStorage
    const localServices = JSON.parse(localStorage.getItem('jasaq_local_services') || '[]');
    const activeLocalServices = localServices.filter((s: any) => s.status === 'active');
    
    // Normalize field names if necessary (like categoryId vs category)
    const normalizedLocal = activeLocalServices.map((s: any) => ({
      ...s,
      categoryId: s.category || s.categoryId // Handle both naming conventions
    }));

    const allServices = [...normalizedLocal, ...SERVICES];

    return allServices.filter(service => {
      const categoryMatch = currentCategory === 'all' || 
        CATEGORIES.find(c => c.id === service.categoryId)?.slug === currentCategory;
      
      const searchMatch = !currentSearch || 
        service.title.toLowerCase().includes(currentSearch.toLowerCase()) ||
        service.description.toLowerCase().includes(currentSearch.toLowerCase()) ||
        service.tags?.some(t => t.toLowerCase().includes(currentSearch.toLowerCase()));

      return categoryMatch && searchMatch;
    });
  }, [currentCategory, currentSearch]);

  const handleCategoryChange = (slug: string) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      if (slug === 'all') newParams.delete('category');
      else newParams.set('category', slug);
      return newParams;
    });
  };

  const handleSortChange = (sort: string) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      newParams.set('sort', sort);
      return newParams;
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search & Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-heading font-bold text-slate-900 mb-2">
            {currentSearch ? `Hasil untuk "${currentSearch}"` : 'Jelajahi Jasa'}
          </h1>
          <p className="text-slate-500">
            Ditemukan {filteredServices.length} jasa profesional pilihan untuk Anda.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <select 
              className="appearance-none bg-white border border-slate-200 rounded-xl px-5 py-2.5 pr-10 text-sm font-semibold focus:ring-2 focus:ring-brand focus:border-transparent outline-none cursor-pointer"
              value={currentSort}
              onChange={(e) => handleSortChange(e.target.value)}
            >
              <option value="relevant">Relevansi</option>
              <option value="newest">Terbaru</option>
              <option value="popular">Terpopuler</option>
              <option value="price_low">Harga Terendah</option>
              <option value="price_high">Harga Tertinggi</option>
            </select>
            <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>

          <div className="flex bg-white border border-slate-200 rounded-xl p-1">
            <button 
              onClick={() => setViewMode('grid')}
              className={clsx('p-2 rounded-lg transition-all', viewMode === 'grid' ? 'bg-brand text-white shadow-md' : 'text-slate-400 hover:bg-slate-50')}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={clsx('p-2 rounded-lg transition-all', viewMode === 'list' ? 'bg-brand text-white shadow-md' : 'text-slate-400 hover:bg-slate-50')}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          
          <button 
            className="md:hidden flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-bold active:scale-95"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Filter className="h-4 w-4" /> Filter
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 relative">
        {/* Sidebar Filters */}
        <aside className={clsx(
          "lg:w-64 shrink-0 transition-transform duration-300 lg:translate-x-0 fixed lg:static inset-0 z-[60] lg:z-10",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          {/* Overlay Mobile */}
          <div 
            className="absolute inset-0 bg-black/50 lg:hidden" 
            onClick={() => setIsSidebarOpen(false)}
          ></div>
          
          <div className="relative w-80 lg:w-full h-full bg-white lg:bg-transparent p-6 lg:p-0 overflow-y-auto">
            <div className="flex items-center justify-between lg:hidden mb-6">
              <h2 className="text-xl font-heading font-bold">Filter</h2>
              <button onClick={() => setIsSidebarOpen(false)}><X className="h-6 w-6" /></button>
            </div>

            <div className="space-y-8">
              {/* Categories */}
              <div>
                <h3 className="font-heading font-bold text-slate-900 mb-4 flex items-center gap-2">
                  Kategori
                </h3>
                <div className="space-y-1">
                  <button 
                    onClick={() => handleCategoryChange('all')}
                    className={clsx(
                      "w-full text-left px-3 py-2 rounded-lg text-sm transition-all",
                      currentCategory === 'all' ? "bg-brand text-white font-bold" : "text-slate-600 hover:bg-slate-100"
                    )}
                  >
                    Semua Kategori
                  </button>
                  {CATEGORIES.map(cat => (
                    <button 
                      key={cat.id}
                      onClick={() => handleCategoryChange(cat.slug)}
                      className={clsx(
                        "w-full text-left px-3 py-2 rounded-lg text-sm transition-all",
                        currentCategory === cat.slug ? "bg-brand text-white font-bold" : "text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div>
                <h3 className="font-heading font-bold text-slate-900 mb-4">Rentang Harga</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">Min</label>
                      <input type="text" placeholder="Rp 0" className="w-full text-sm border border-slate-200 rounded-lg p-2" />
                    </div>
                    <div className="flex-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">Max</label>
                      <input type="text" placeholder="Rp 10jt+" className="w-full text-sm border border-slate-200 rounded-lg p-2" />
                    </div>
                  </div>
                  <button className="w-full btn-primary text-xs py-2">Terapkan</button>
                </div>
              </div>

              {/* Rating Filter */}
              <div>
                <h3 className="font-heading font-bold text-slate-900 mb-4">Rating</h3>
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map(star => (
                    <label key={star} className="flex items-center gap-3 cursor-pointer group">
                      <input type="checkbox" className="w-4 h-4 rounded text-brand focus:ring-brand" />
                      <div className="flex items-center gap-1">
                        <div className="flex text-yellow-400">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <SearchIcon key={i} className={clsx("h-3 w-3", i < star ? "fill-current" : "text-slate-200")} />
                          ))}
                        </div>
                        <span className="text-xs text-slate-500 font-medium">{star === 5 ? '5.0' : `${star}.0 ke atas`}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Grid */}
        <div className="flex-1">
          {filteredServices.length > 0 ? (
            <div className={clsx(
              "grid gap-6",
              viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
            )}>
              {filteredServices.map(service => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] p-20 text-center flex flex-col items-center gap-4">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-2">
                <SearchIcon className="h-12 w-12" />
              </div>
              <h3 className="text-2xl font-heading font-bold text-slate-900">Jasa Tidak Ditemukan</h3>
              <p className="text-slate-500 max-w-sm">
                Coba gunakan kata kunci lain atau ubah filter kategori Anda.
              </p>
              <button 
                onClick={() => setSearchParams({})}
                className="mt-4 text-brand font-bold bg-brand-light px-6 py-2 rounded-xl hover:bg-brand hover:text-white transition-all"
              >
                Reset Semua Filter
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
