import { useEffect, useState, FormEvent } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Save, X, Clock, DollarSign, RotateCcw,
  Eye as EyeIcon, Star, AlertTriangle, Upload,
} from 'lucide-react';
import { serviceApi } from '../../api/service.api';
import { categoryApi, type Category } from '../../api/category.api';
import { useApp } from '../../App';
import { toast } from '../../components/ui/Toast';

function StatusBadge({ status }: { status: string }) {
  const s = String(status ?? '').toLowerCase();
  const map: Record<string, { label: string; className: string }> = {
    approved: { label: 'Aktif', className: 'bg-success/10 text-success border border-success/30' },
    pending: { label: 'Menunggu Review', className: 'bg-amber-50 text-amber-700 border border-amber-200' },
    rejected: { label: 'Ditolak', className: 'bg-red-50 text-red-700 border border-red-200' },
    inactive: { label: 'Nonaktif', className: 'bg-surface text-ink-2 border border-stone-warm' },
  };
  const v = map[s] ?? { label: status, className: 'bg-surface text-ink-2 border border-stone-warm' };
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${v.className}`}>
      {v.label}
    </span>
  );
}

export default function SellerServicesDetail() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useApp();

  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  const [isEditing, setIsEditing] = useState(searchParams.get('edit') === '1');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '', category_id: '', short_description: '', description: '',
    price: '', delivery_days: '3', revision_limit: '2',
  });

  const load = () => {
    if (!serviceId) return;
    setLoading(true);
    serviceApi.fetchById(serviceId)
      .then((data: any) => {
        setService(data);
        setFormData({
          title: data.title ?? '',
          category_id: String(data.category_id ?? data.category?.id ?? ''),
          short_description: data.short_description ?? '',
          description: data.description ?? '',
          price: String(data.price ?? ''),
          delivery_days: String(data.delivery_days ?? '3'),
          revision_limit: String(data.revision_limit ?? '2'),
        });
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [serviceId]);
  useEffect(() => { categoryApi.fetchAll().then(setCategories).catch(() => {}); }, []);

  const isOwner = service && user && String(service.seller_id) === String(user.id);

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setThumbnailPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!serviceId) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await serviceApi.update(serviceId, {
        title: formData.title,
        category_id: Number(formData.category_id),
        short_description: formData.short_description || undefined,
        description: formData.description,
        price: parseFloat(formData.price),
        delivery_days: parseInt(formData.delivery_days),
        revision_limit: parseInt(formData.revision_limit),
        thumbnail: thumbnailFile,
      });
      setService(updated);
      setThumbnailFile(null);
      setThumbnailPreview(null);
      setIsEditing(false);
      toast.success('Data jasa berhasil diperbarui.');
    } catch (err: any) {
      const msg = err?.message?.title?.[0]
        || err?.message?.category_id?.[0]
        || err?.message?.description?.[0]
        || err?.message?.price?.[0]
        || err?.message
        || 'Gagal memperbarui jasa.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound || !service) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="card-hover bg-white p-8 max-w-md w-full text-center">
          <p className="text-ink-3 text-sm mb-4">Jasa tidak ditemukan.</p>
          <Link to="/seller/services" className="btn-secondary text-sm inline-flex">Kembali ke Daftar Jasa</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/seller/services')} className="p-2 bg-white rounded-xl shadow-sm border border-stone-warm hover:bg-surface transition-all">
            <ArrowLeft className="h-5 w-5 text-ink-2" />
          </button>
          <div>
            <h1 className="text-2xl font-heading font-extrabold text-ink">{isEditing ? 'Edit Jasa' : service.title}</h1>
            {!isEditing && <div className="mt-1"><StatusBadge status={service.status} /></div>}
          </div>
        </div>

        {isOwner && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand hover:bg-brand-dark text-white rounded-2xl font-extrabold text-xs uppercase tracking-wide shadow-lg shadow-brand/20 transition-all active:scale-95"
          >
            <Pencil className="h-4 w-4" /> Edit Jasa
          </button>
        )}
      </header>

      {service.status === 'rejected' && service.rejection_reason && !isEditing && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-red-700">Jasa ditolak admin</p>
            <p className="text-xs text-red-600 mt-0.5">{service.rejection_reason}</p>
          </div>
        </div>
      )}

      {!isEditing ? (
        <div className="bg-white rounded-[2rem] shadow-sm border border-stone-warm overflow-hidden">
          <div className="aspect-[16/7] bg-surface">
            {service.thumbnail ? (
              <img src={service.thumbnail} alt={service.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-ink-4 text-sm">Tidak ada thumbnail</div>
            )}
          </div>

          <div className="p-8 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-surface rounded-2xl text-center">
                <DollarSign className="h-4 w-4 text-brand mx-auto mb-1" />
                <p className="text-sm font-extrabold text-ink">Rp {Number(service.price ?? 0).toLocaleString('id-ID')}</p>
                <p className="text-[11px] text-ink-4 uppercase tracking-wider mt-0.5">Harga</p>
              </div>
              <div className="p-4 bg-surface rounded-2xl text-center">
                <Clock className="h-4 w-4 text-brand mx-auto mb-1" />
                <p className="text-sm font-extrabold text-ink">{service.delivery_days} Hari</p>
                <p className="text-[11px] text-ink-4 uppercase tracking-wider mt-0.5">Waktu Kirim</p>
              </div>
              <div className="p-4 bg-surface rounded-2xl text-center">
                <RotateCcw className="h-4 w-4 text-brand mx-auto mb-1" />
                <p className="text-sm font-extrabold text-ink">{service.revision_limit}×</p>
                <p className="text-[11px] text-ink-4 uppercase tracking-wider mt-0.5">Revisi</p>
              </div>
              <div className="p-4 bg-surface rounded-2xl text-center">
                <Star className="h-4 w-4 text-brand mx-auto mb-1" />
                <p className="text-sm font-extrabold text-ink">{Number(service.average_rating ?? 0).toFixed(1)}</p>
                <p className="text-[11px] text-ink-4 uppercase tracking-wider mt-0.5">Rating</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-ink-3">
              <EyeIcon className="h-3.5 w-3.5" /> {service.views ?? 0} dilihat
              <span className="text-stone-warm">•</span>
              {service.category?.name ?? 'Tanpa kategori'}
            </div>

            {service.short_description && (
              <p className="text-sm text-ink-3 italic">{service.short_description}</p>
            )}

            <div>
              <h3 className="text-xs font-extrabold text-ink-4 uppercase tracking-wide mb-2">Deskripsi Lengkap</h3>
              <p className="text-sm text-ink-2 leading-relaxed whitespace-pre-line">{service.description}</p>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-red-700">{error}</p>
            </div>
          )}

          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-stone-warm space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-ink-2">Judul Jasa</label>
              <input
                required
                type="text"
                maxLength={100}
                className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-ink-2">Kategori</label>
                <select
                  required
                  className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium appearance-none"
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-ink-2">Deskripsi Singkat</label>
                <input
                  type="text"
                  maxLength={150}
                  className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium"
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-ink-2">Deskripsi Lengkap</label>
              <textarea
                required
                rows={6}
                className="w-full px-5 py-4 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium text-sm"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-ink-2 flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-brand" /> Harga (Rp)
                </label>
                <input
                  required
                  type="number"
                  min="1000"
                  step="500"
                  className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-ink-2 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand" /> Waktu Kirim (Hari)
                </label>
                <select
                  required
                  className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                  value={formData.delivery_days}
                  onChange={(e) => setFormData({ ...formData, delivery_days: e.target.value })}
                >
                  {[1, 2, 3, 5, 7, 14, 21, 30].map(d => (
                    <option key={d} value={d}>{d} Hari</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-ink-2 flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-brand" /> Jumlah Revisi
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  max="99"
                  className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                  value={formData.revision_limit}
                  onChange={(e) => setFormData({ ...formData, revision_limit: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-ink-2">Thumbnail</label>
              <input type="file" id="thumbnail-edit-upload" className="hidden" accept="image/*" onChange={handleThumbnailChange} />
              <label
                htmlFor="thumbnail-edit-upload"
                className="aspect-[16/7] bg-surface border-2 border-dashed border-stone-warm rounded-3xl flex flex-col items-center justify-center gap-3 hover:bg-stone-warm hover:border-brand transition-all cursor-pointer group overflow-hidden relative"
              >
                {(thumbnailPreview || service.thumbnail) ? (
                  <img src={thumbnailPreview ?? service.thumbnail} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <div className="p-4 bg-white rounded-2xl shadow-sm text-ink-4 group-hover:text-brand transition-colors">
                      <Upload className="h-8 w-8" />
                    </div>
                    <p className="text-xs font-bold text-ink">Klik untuk upload thumbnail baru</p>
                  </>
                )}
              </label>
            </div>

            <p className="text-xs text-ink-4">
              Perubahan akan dikirim ulang untuk ditinjau admin sebelum tampil kembali di marketplace.
            </p>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => { setIsEditing(false); setError(null); setThumbnailFile(null); setThumbnailPreview(null); }}
              className="flex-1 py-4 bg-white border border-stone-warm rounded-2xl font-extrabold text-ink-3 hover:bg-surface transition-all inline-flex items-center justify-center gap-2"
            >
              <X className="h-4 w-4" /> Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-[2] py-4 bg-brand hover:bg-brand-dark text-white rounded-2xl font-extrabold text-lg shadow-xl shadow-brand/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <><Save className="h-5 w-5" /> Simpan Perubahan</>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
