import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, ChevronDown, LayoutGrid, List, Search as SearchIcon, X, Star, SlidersHorizontal } from 'lucide-react';
import { categoryApi } from '../../api/category.api';
import ServiceCard from '../../components/ui/ServiceCard';
import { clsx } from 'clsx';
import { serviceService } from '../../services/service.service';

export default function BrowseServices() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const currentCategory = searchParams.get('category') || 'all';
  const currentSearch = searchParams.get('search') || '';
  const currentSort = searchParams.get('sort') || 'relevant';

  const [rawServices, setRawServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Backend filter uses numeric category_id.
  // UI query param uses category slug (cat.slug), so resolve slug -> id here.
  const resolvedCategoryId = useMemo(() => {
    if (!currentCategory || currentCategory === 'all') return 'all';
    const hit = categories.find((c: any) => c.slug === currentCategory);
    return hit ? hit.id : currentCategory;
  }, [currentCategory, categories]);







  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedRatings, setSelectedRatings] = useState<number[]>([]);

  useEffect(() => {
    setIsLoading(true);
    setPage(1);

    serviceService
      .getServicesPage({ category_id: resolvedCategoryId, search: currentSearch, page: 1 })
      .then((res) => {
        setRawServices(res.items);
        setLastPage(res.lastPage);
        setTotal(res.total);
      })
      .catch(() => {
        setRawServices([]);
        setLastPage(1);
        setTotal(0);
      })
      .finally(() => setIsLoading(false));

    categoryApi.fetchAll().then((cats) => setCategories(cats || []));
  }, [resolvedCategoryId, currentSearch]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setIsLoadingMore(true);
    serviceService
      .getServicesPage({ category_id: resolvedCategoryId, search: currentSearch, page: nextPage })
      .then((res) => {
        setRawServices((prev) => [...prev, ...res.items]);
        setPage(nextPage);
        setLastPage(res.lastPage);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setIsLoadingMore(false));
  };


  const handleCategoryChange = (slug: string) => {
    setSearchParams(prev => {
      const p = new URLSearchParams(prev);
      if (slug === 'all') p.delete('category'); else p.set('category', slug);
      return p;
    });
  };

  const handleSortChange = (sort: string) => {
    setSearchParams(prev => {
      const p = new URLSearchParams(prev);
      p.set('sort', sort);
      return p;
    });
  };

  const handleRatingToggle = (star: number) => {
    setSelectedRatings(prev => prev.includes(star) ? prev.filter(r => r !== star) : [...prev, star]);
  };

  const handleResetFilters = () => {
    setSearchParams({});
    setMinPrice('');
    setMaxPrice('');
    setSelectedRatings([]);
  };

  const filteredServices = useMemo(() => {
    let list = [...rawServices];

    if (minPrice.trim()) {
      const min = parseFloat(minPrice.replace(/[^0-9]/g, ''));
      if (!isNaN(min)) list = list.filter(s => Number(s.price) >= min);
    }
    if (maxPrice.trim()) {
      const max = parseFloat(maxPrice.replace(/[^0-9]/g, ''));
      if (!isNaN(max)) list = list.filter(s => Number(s.price) <= max);
    }
    if (selectedRatings.length > 0) {
      list = list.filter(s => {
        const rating = s.average_rating ? Number(s.average_rating) : (s.rating ? Number(s.rating) : 5);
        return selectedRatings.some(r => rating >= r);
      });
    }
    if (currentSort === 'price_low') list.sort((a, b) => Number(a.price) - Number(b.price));
    else if (currentSort === 'price_high') list.sort((a, b) => Number(b.price) - Number(a.price));
    else if (currentSort === 'newest') list.sort((a, b) => new Date(b.created_at || Date.now()).getTime() - new Date(a.created_at || Date.now()).getTime());
    else if (currentSort === 'popular') list.sort((a, b) => (b.completed_orders_count || 0) - (a.completed_orders_count || 0));

    return list;
  }, [rawServices, minPrice, maxPrice, selectedRatings, currentSort]);

  const activeFilterCount = [
    currentCategory !== 'all' ? 1 : 0,
    minPrice || maxPrice ? 1 : 0,
    selectedRatings.length > 0 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="bg-surface min-h-screen">
      {/* Page header */}
      <div className="bg-white border-b border-stone-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-heading font-extrabold text-ink">
                {currentSearch ? (
                  <>Hasil untuk <span className="text-brand">"{currentSearch}"</span></>
                ) : 'Jelajahi Jasa'}
              </h1>
              {!isLoading && (
                <p className="text-sm text-ink-3 mt-0.5">
                  {minPrice || maxPrice || selectedRatings.length > 0 ? filteredServices.length : total} jasa ditemukan
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Sort dropdown */}
              <div className="relative">
                <select
                  className="appearance-none bg-white border border-stone-warm rounded-xl pl-4 pr-9 py-2.5 text-sm font-semibold text-ink focus:ring-2 focus:ring-brand/15 focus:border-brand/40 outline-none cursor-pointer transition-all"
                  value={currentSort}
                  onChange={e => handleSortChange(e.target.value)}
                  aria-label="Urutkan"
                >
                  <option value="relevant">Relevansi</option>
                  <option value="newest">Terbaru</option>
                  <option value="popular">Terpopuler</option>
                  <option value="price_low">Harga Terendah</option>
                  <option value="price_high">Harga Tertinggi</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-4 pointer-events-none" />
              </div>

              {/* View toggle */}
              <div className="flex bg-surface-2 border border-stone-warm rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={clsx('p-2 rounded-lg transition-all', viewMode === 'grid' ? 'bg-white shadow-sm text-brand' : 'text-ink-4 hover:text-ink')}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={clsx('p-2 rounded-lg transition-all', viewMode === 'list' ? 'bg-white shadow-sm text-brand' : 'text-ink-4 hover:text-ink')}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              {/* Mobile filter button */}
              <button
                className="lg:hidden relative flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-warm rounded-xl text-sm font-semibold text-ink hover:border-brand/40 transition-colors"
                onClick={() => setIsSidebarOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">

          {/* ── Sidebar Filters ──────────────────────── */}
          {/* Mobile overlay */}
          {isSidebarOpen && (
            <div
              className="fixed inset-0 bg-black/40 z-50 lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          <aside className={clsx(
            'shrink-0 w-64 transition-transform duration-300 lg:translate-x-0',
            'fixed lg:static inset-y-0 left-0 z-50 lg:z-auto',
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}>
            <div className="h-full lg:h-auto overflow-y-auto bg-white lg:bg-transparent p-5 lg:p-0 border-r lg:border-0 border-stone-warm">
              {/* Mobile header */}
              <div className="flex items-center justify-between mb-5 lg:hidden">
                <h2 className="font-heading font-bold text-ink">Filter</h2>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 text-ink-3 hover:text-ink rounded-lg hover:bg-surface-2 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Categories */}
                <div>
                  <h3 className="eyebrow mb-3">Kategori</h3>
                  <div className="space-y-0.5">
                    <button
                      onClick={() => handleCategoryChange('all')}
                      className={clsx(
                        'w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                        currentCategory === 'all'
                          ? 'bg-brand text-white font-semibold'
                          : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
                      )}
                    >
                      Semua Kategori
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => handleCategoryChange(cat.slug)}
                        className={clsx(
                          'w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                          currentCategory === cat.slug
                            ? 'bg-brand text-white font-semibold'
                            : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
                        )}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-stone-warm" />

                {/* Price range */}
                <div>
                  <h3 className="eyebrow mb-3">Rentang Harga</h3>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-semibold text-ink-4 uppercase tracking-wider mb-1 block">Min</label>
                        <input
                          type="text"
                          placeholder="Rp 0"
                          className="input-field py-2 text-sm"
                          value={minPrice}
                          onChange={e => setMinPrice(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-ink-4 uppercase tracking-wider mb-1 block">Max</label>
                        <input
                          type="text"
                          placeholder="Rp 10jt"
                          className="input-field py-2 text-sm"
                          value={maxPrice}
                          onChange={e => setMaxPrice(e.target.value)}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setIsSidebarOpen(false)}
                      className="w-full btn-primary text-xs py-2"
                    >
                      Terapkan Harga
                    </button>
                  </div>
                </div>

                <div className="h-px bg-stone-warm" />

                {/* Rating filter */}
                <div>
                  <h3 className="eyebrow mb-3">Rating Minimum</h3>
                  <div className="space-y-1.5">
                    {[5, 4, 3, 2, 1].map(star => (
                      <label key={star} className="flex items-center gap-3 cursor-pointer group py-1.5 px-2 rounded-xl hover:bg-surface-2 transition-colors">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-stone-warm text-brand focus:ring-brand/30 focus:ring-2"
                          checked={selectedRatings.includes(star)}
                          onChange={() => handleRatingToggle(star)}
                        />
                        <div className="flex items-center gap-1.5">
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={clsx('h-3 w-3', i < star ? 'fill-amber-400 text-amber-400' : 'text-stone-warm')}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-ink-3 font-medium">
                            {star === 5 ? '5.0' : `${star}.0+`}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Reset */}
                {activeFilterCount > 0 && (
                  <button
                    onClick={handleResetFilters}
                    className="w-full text-xs font-semibold text-danger border border-red-200 py-2 rounded-xl hover:bg-red-50 transition-colors"
                  >
                    Reset Semua Filter
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* ── Main Content ─────────────────────────── */}
          <div className="flex-1 min-w-0">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-64 rounded-2xl bg-stone-warm/40 animate-pulse" />
                ))}
              </div>
            ) : filteredServices.length > 0 ? (
              <>
                <div className={clsx(
                  'grid gap-5',
                  viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'
                )}>
                  {filteredServices.map(service => (
                    <ServiceCard key={service.id} service={service} />
                  ))}
                </div>
                {page < lastPage && (
                  <div className="flex justify-center mt-8">
                    <button
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="btn-secondary text-sm px-6 py-2.5 disabled:opacity-50"
                    >
                      {isLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-24 text-center bg-white rounded-2xl border border-stone-warm">
                <div className="h-16 w-16 bg-surface-2 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <SearchIcon className="h-7 w-7 text-ink-4" />
                </div>
                <h3 className="text-lg font-heading font-bold text-ink mb-2">Jasa Tidak Ditemukan</h3>
                <p className="text-sm text-ink-3 max-w-xs mx-auto mb-6">
                  Coba gunakan kata kunci lain atau ubah filter kategorimu.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="btn-secondary text-sm py-2.5 px-6"
                >
                  Reset Filter
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
