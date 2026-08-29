import React, { useState, useEffect, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Upload, Save, AlertCircle,
  Clock, DollarSign, RotateCcw, AlertTriangle, CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { serviceApi } from '../../api/service.api';
import { categoryApi } from '../../api/category.api';
import { toast } from '../../components/ui/Toast';
import type { Category } from '../../api/category.api';

export default function CreateService() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category_id: '',
    short_description: '',
    description: '',
    price: '',
    delivery_days: '3',
    revision_limit: '2',
  });

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  useEffect(() => {
    categoryApi.fetchAll().then(setCategories).catch(() => {});
  }, []);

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
    if (!agreedToTerms) return setError('Anda harus menyetujui syarat & ketentuan JASAQ.');
    if (!formData.category_id) return setError('Pilih kategori jasa terlebih dahulu.');

    setLoading(true);
    setError(null);

    try {
      await serviceApi.create({
        title: formData.title,
        category_id: Number(formData.category_id),
        short_description: formData.short_description || undefined,
        description: formData.description,
        price: parseFloat(formData.price),
        delivery_days: parseInt(formData.delivery_days),
        revision_limit: parseInt(formData.revision_limit),
        thumbnail: thumbnailFile,
      });

      toast.success('Data jasa berhasil ditambahkan.');
      setSuccess(true);
      setTimeout(() => navigate('/seller/dashboard'), 3000);
    } catch (err: any) {
      const msg = err?.message?.title?.[0]
        || err?.message?.category_id?.[0]
        || err?.message?.description?.[0]
        || err?.message?.price?.[0]
        || err?.message
        || 'Terjadi kesalahan saat membuat jasa.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-5 max-w-md"
        >
          <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto">
            <Clock className="h-10 w-10 text-amber-500" />
          </div>
          <h2 className="text-3xl font-heading font-extrabold text-ink">Jasa Menunggu Peninjauan</h2>
          <p className="text-ink-3 font-medium leading-relaxed">
            Jasa Anda berhasil dikirim! Tim admin JASAQ akan meninjau dalam 1×24 jam. Anda akan mendapat notifikasi setelah disetujui.
          </p>
          <div className="flex gap-3 justify-center">
            <div className="px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-xs font-extrabold uppercase tracking-wide">
              Status: Pending Review
            </div>
          </div>
          <p className="text-xs text-ink-4">Mengalihkan ke dashboard...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <header className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/seller/dashboard" className="p-2 bg-white rounded-xl shadow-sm border border-stone-warm hover:bg-surface transition-all">
            <ArrowLeft className="h-5 w-5 text-ink-2" />
          </Link>
          <div>
            <h1 className="text-3xl font-heading font-extrabold text-ink">Buat Jasa Baru</h1>
            <p className="text-ink-3">Tawarkan keahlianmu ke ribuan pembeli di JASAQ.</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl">
          <Clock className="h-4 w-4 text-amber-500" />
          <span className="text-xs font-extrabold text-amber-700">Jasa akan di-review admin</span>
        </div>
      </header>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm font-bold text-red-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Basic Info */}
        <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-stone-warm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-brand/10 text-brand rounded-lg flex items-center justify-center font-extrabold text-xs">1</div>
            <h3 className="font-heading font-bold text-ink">Informasi Dasar</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-ink-2">Judul Jasa <span className="text-red-400">*</span></label>
              <input
                required
                type="text"
                placeholder="Contoh: Saya akan mendesain logo minimalis profesional"
                className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                maxLength={100}
              />
              <div className="flex justify-between px-1">
                <p className="text-[11px] text-ink-4">Judul harus menarik dan menjelaskan jasa secara singkat.</p>
                <span className="text-[11px] font-bold text-ink-4">{formData.title.length}/100</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-ink-2">Kategori <span className="text-red-400">*</span></label>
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
                  placeholder="Satu kalimat tentang jasa Anda (maks 150 karakter)"
                  className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium"
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  maxLength={150}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Description & Price */}
        <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-stone-warm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-brand/10 text-brand rounded-lg flex items-center justify-center font-extrabold text-xs">2</div>
            <h3 className="font-heading font-bold text-ink">Deskripsi & Harga</h3>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-ink-2">Deskripsi Lengkap Jasa <span className="text-red-400">*</span></label>
              <textarea
                required
                rows={6}
                placeholder="Jelaskan secara detail apa yang akan pembeli dapatkan, proses kerja, dan mengapa harus memilih jasa Anda..."
                className="w-full px-5 py-4 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium text-sm"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-ink-2 flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-brand" /> Harga (Rp) <span className="text-red-400">*</span>
                </label>
                <input
                  required
                  type="number"
                  min="1000"
                  step="500"
                  placeholder="Contoh: 150000"
                  className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-ink-2 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand" /> Waktu Kirim (Hari) <span className="text-red-400">*</span>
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
                  <RotateCcw className="h-4 w-4 text-brand" /> Jumlah Revisi <span className="text-red-400">*</span>
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  max="99"
                  placeholder="0 = tidak ada"
                  className="w-full px-5 py-3 bg-surface border border-stone-warm rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                  value={formData.revision_limit}
                  onChange={(e) => setFormData({ ...formData, revision_limit: e.target.value })}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Media */}
        <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-stone-warm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-brand/10 text-brand rounded-lg flex items-center justify-center font-extrabold text-xs">3</div>
            <h3 className="font-heading font-bold text-ink">Media Jasa</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-sm font-bold text-ink-2">Thumbnail Utama</label>
              <input type="file" id="thumbnail-upload" className="hidden" accept="image/*" onChange={handleThumbnailChange} />
              <label
                htmlFor="thumbnail-upload"
                className="aspect-[16/10] bg-surface border-2 border-dashed border-stone-warm rounded-3xl flex flex-col items-center justify-center gap-3 hover:bg-stone-warm hover:border-brand transition-all cursor-pointer group overflow-hidden relative"
              >
                {thumbnailPreview ? (
                  <img src={thumbnailPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <div className="p-4 bg-white rounded-2xl shadow-sm text-ink-4 group-hover:text-brand transition-colors">
                      <Upload className="h-8 w-8" />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-bold text-ink">Klik untuk upload thumbnail</p>
                      <p className="text-[11px] text-ink-4">JPG, PNG, WebP · Maks 2MB</p>
                    </div>
                  </>
                )}
              </label>
            </div>

            <div className="bg-brand/5 p-6 rounded-3xl border border-brand/10 h-fit self-center">
              <div className="flex items-center gap-2 text-brand font-extrabold text-xs uppercase tracking-wide mb-3">
                <AlertCircle className="h-4 w-4" /> Tips Berjualan
              </div>
              <ul className="space-y-2 text-xs text-brand/70 font-medium leading-relaxed">
                <li>• Judul yang jelas meningkatkan konversi 3×.</li>
                <li>• Deskripsi detail membangun kepercayaan pembeli.</li>
                <li>• Thumbnail berkualitas tinggi menarik lebih banyak klik.</li>
                <li>• Harga kompetitif membantu mendapat pesanan pertama.</li>
                <li>• Respon cepat adalah kunci sukses seller.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 4: Legal */}
        <section className="bg-ink text-white rounded-[2rem] p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-white/10 text-white rounded-lg flex items-center justify-center font-extrabold text-xs">4</div>
            <h3 className="font-heading font-bold">Kepatuhan Hukum & Peraturan</h3>
          </div>

          <div className="space-y-4 text-xs text-white/60 font-medium leading-relaxed">
            <p>Berdasarkan <span className="text-white font-bold">UU No. 19 Tahun 2016 (UU ITE)</span> dan <span className="text-white font-bold">UU No. 28 Tahun 2014 (Hak Cipta)</span>, Seller di JASAQ dilarang keras untuk:</p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 list-disc pl-4">
              <li>Menjual konten pornografi atau asusila.</li>
              <li>Menawarkan jasa perjudian atau promosi judi online.</li>
              <li>Menggunakan aset tanpa lisensi resmi.</li>
              <li>Menyebarkan hoaks, ujaran kebencian, atau konten SARA.</li>
              <li>Melakukan transaksi di luar platform JASAQ.</li>
              <li>Menjual data pribadi orang lain secara ilegal.</li>
            </ul>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 mt-6">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="legal-check"
                  className="mt-1 w-5 h-5 rounded border-none bg-white/20 text-brand focus:ring-brand"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  required
                />
                <label htmlFor="legal-check" className="text-[11px] font-bold text-white/80 cursor-pointer">
                  Saya menyatakan bahwa jasa yang saya tawarkan tidak melanggar hukum Negara Republik Indonesia dan kebijakan JASAQ.
                </label>
              </div>
            </div>
          </div>
        </section>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/seller/dashboard')}
            className="flex-1 py-4 bg-white border border-stone-warm rounded-2xl font-extrabold text-ink-3 hover:bg-surface transition-all"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-[2] py-4 bg-brand hover:bg-brand-dark text-white rounded-2xl font-extrabold text-lg shadow-xl shadow-brand/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                Mengirim...
              </>
            ) : (
              <><Save className="h-5 w-5" /> Kirim untuk Direview Admin</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
