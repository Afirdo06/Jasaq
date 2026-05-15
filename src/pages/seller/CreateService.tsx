import React, { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Upload, Plus, X, Save, AlertCircle, 
  CheckCircle2, DollarSign, Clock, RotateCcw 
} from 'lucide-react';
import { CATEGORIES } from '../../lib/mockData';
import { motion } from 'motion/react';
import { clsx } from 'clsx';

export default function CreateService() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    price: '',
    delivery: '3',
    revisions: '3',
    description: '',
    tags: [] as string[],
  });

  const [tagInput, setTagInput] = useState('');
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && formData.tags.length < 5) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) return alert('Anda harus menyetujui syarat & ketentuan JASAQ.');
    
    const userStr = localStorage.getItem('jasaq_user');
    const currentUser = userStr ? JSON.parse(userStr) : null;

    setLoading(true);
    
    // Create new service object
    const newService = {
      id: `SRV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      title: formData.title,
      category: formData.category,
      price: parseInt(formData.price),
      deliveryTime: parseInt(formData.delivery),
      revisions: parseInt(formData.revisions),
      description: formData.description,
      tags: formData.tags,
      thumbnail: thumbnailPreview || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800',
      sellerId: currentUser?.id,
      sellerName: currentUser?.name,
      sellerAvatar: currentUser?.avatar,
      ratingAvg: 0,
      totalOrders: 0,
      status: 'pending', // Waiting for Admin approval
      createdAt: new Date().toISOString(),
      slug: formData.title.toLowerCase().replace(/ /g, '-') + '-' + Math.random().toString(36).substr(2, 5)
    };

    // Save to localStorage
    const existingServices = JSON.parse(localStorage.getItem('jasaq_local_services') || '[]');
    localStorage.setItem('jasaq_local_services', JSON.stringify([newService, ...existingServices]));

    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => navigate('/seller/dashboard'), 3000);
    }, 1500);
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-4 max-w-md"
        >
          <div className="w-20 h-20 bg-brand/10 text-brand rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="h-10 w-10 text-brand" />
          </div>
          <h2 className="text-3xl font-heading font-black text-slate-900">Jasa Menunggu Peninjauan</h2>
          <p className="text-slate-500 font-medium">Terima kasih! Jasa Anda telah berhasil dikirim. Tim admin JASAQ akan meninjau jasa Anda dalam waktu maksimal 1x24 jam untuk memastikan kepatuhan terhadap standar kualitas dan hukum yang berlaku.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <header className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Link to="/seller/dashboard" className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-all">
                <ArrowLeft className="h-5 w-5 text-slate-600" />
            </Link>
            <div>
                <h1 className="text-3xl font-heading font-black text-slate-900">Buat Jasa Baru</h1>
                <p className="text-slate-500">Tawarkan keahlianmu ke ribuan pembeli di JASAQ.</p>
            </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Dasar */}
        <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-brand-light text-brand rounded-lg flex items-center justify-center font-black text-xs">1</div>
                <h3 className="font-heading font-bold text-slate-900">Informasi Dasar</h3>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Judul Jasa</label>
                    <input 
                        required
                        type="text" 
                        placeholder="Contoh: Saya akan mendesain logo minimalis untuk brand Anda"
                        className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        maxLength={100}
                    />
                    <div className="flex justify-between items-center px-1">
                        <p className="text-[10px] text-slate-400 font-medium">Judul harus menarik dan menjelaskan jasa secara singkat.</p>
                        <span className="text-[10px] font-bold text-slate-400">{formData.title.length}/100</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Kategori</label>
                        <select 
                            required
                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium appearance-none"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        >
                            <option value="">Pilih Kategori</option>
                            {CATEGORIES.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Tag (Maks 5)</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder="Tekan Enter untuk menambah tag"
                                className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                            />
                            <button 
                                type="button"
                                onClick={addTag}
                                className="absolute right-3 top-2.5 p-1 bg-brand text-white rounded-lg hover:bg-brand-dark transition-all"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {formData.tags.map(tag => (
                                <span key={tag} className="px-3 py-1 bg-brand-light text-brand text-xs font-bold rounded-full flex items-center gap-1">
                                    #{tag}
                                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500"><X className="h-3 w-3" /></button>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* Section 2: Detail */}
        <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-brand-light text-brand rounded-lg flex items-center justify-center font-black text-xs">2</div>
                <h3 className="font-heading font-bold text-slate-900">Deskripsi & Harga</h3>
            </div>

            <div className="space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Deskripsi Jasa</label>
                    <textarea 
                        required
                        rows={6}
                        placeholder="Jelaskan secara detail apa yang akan pembeli dapatkan, proses kerja, dan alasan memilih jasa Anda..."
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-medium text-sm"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    ></textarea>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-brand" /> Harga Mulai (Rp)
                        </label>
                        <input 
                            required
                            type="number" 
                            placeholder="Contoh: 150000"
                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-brand" /> Waktu Kirim (Hari)
                        </label>
                        <select 
                            required
                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                            value={formData.delivery}
                            onChange={(e) => setFormData({ ...formData, delivery: e.target.value })}
                        >
                            {[1, 2, 3, 5, 7, 14, 30].map(d => (
                                <option key={d} value={d}>{d} Hari</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                            <RotateCcw className="h-4 w-4 text-brand" /> Jumlah Revisi
                        </label>
                        <input 
                            required
                            type="number" 
                            placeholder="Contoh: 3"
                            className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                            value={formData.revisions}
                            onChange={(e) => setFormData({ ...formData, revisions: e.target.value })}
                        />
                    </div>
                </div>
            </div>
        </section>

        {/* Section 3: Media */}
        <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-brand-light text-brand rounded-lg flex items-center justify-center font-black text-xs">3</div>
                <h3 className="font-heading font-bold text-slate-900">Media Jasa</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <label className="text-sm font-bold text-slate-700">Thumbnail Utama</label>
                    <input 
                        type="file" 
                        id="thumbnail-upload" 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleThumbnailChange}
                    />
                    <label 
                        htmlFor="thumbnail-upload"
                        className="aspect-[16/10] bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-3 hover:bg-slate-100 hover:border-brand transition-all cursor-pointer group overflow-hidden relative"
                    >
                        {thumbnailPreview ? (
                            <img src={thumbnailPreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <>
                                <div className="p-4 bg-white rounded-2xl shadow-sm text-slate-400 group-hover:text-brand transition-colors">
                                    <Upload className="h-8 w-8" />
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-bold text-slate-900">Klik untuk upload thumbnail</p>
                                    <p className="text-[10px] text-slate-400">Rekomendasi: 1280x720px, Maks 2MB</p>
                                </div>
                            </>
                        )}
                    </label>
                </div>
                <div className="bg-brand/5 p-6 rounded-3xl border border-brand/10 h-fit self-center">
                    <div className="flex items-center gap-2 text-brand font-black text-xs uppercase tracking-widest mb-3">
                        <AlertCircle className="h-4 w-4" /> Tips Berjualan
                    </div>
                    <ul className="space-y-2 text-xs text-brand/70 font-medium leading-relaxed">
                        <li>• Gunakan judul yang langsung ke inti jasa.</li>
                        <li>• Deskripsi yang jelas meningkatkan konversi 40%.</li>
                        <li>• Unggah portfolio terbaik di thumbnail.</li>
                        <li>• Respon pesan cepat adalah kunci sukses seller.</li>
                    </ul>
                </div>
            </div>
        </section>

        {/* Section 4: Legal & Policy */}
        <section className="bg-slate-900 text-white rounded-[2rem] p-8 shadow-xl space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-white/10 text-white rounded-lg flex items-center justify-center font-black text-xs">4</div>
                <h3 className="font-heading font-bold">Kepatuhan Hukum & Peraturan</h3>
            </div>
            
            <div className="space-y-4 text-xs text-white/60 font-medium leading-relaxed">
                <p>Berdasarkan <span className="text-white font-bold">UU No. 19 Tahun 2016 (UU ITE)</span> dan <span className="text-white font-bold">UU No. 28 Tahun 2014 (Hak Cipta)</span>, Seller di JASAQ dilarang keras untuk:</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 list-disc pl-4">
                    <li>Menjual konten pornografi atau asusila.</li>
                    <li>Menawarkan jasa perjudian atau promosi judi online.</li>
                    <li>Menggunakan aset (gambar, font, code) tanpa lisensi resmi.</li>
                    <li>Menyebarkan hoaks, ujaran kebencian, atau konten SARA.</li>
                    <li>Melakukan transaksi di luar platform JASAQ (Side-stepping).</li>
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
                        <label htmlFor="legal-check" className="text-[10px] font-bold text-white/80 cursor-pointer">
                            Saya menyatakan bahwa jasa yang saya tawarkan tidak melanggar hukum Negara Republik Indonesia dan kebijakan JASAQ. Saya bersedia bertanggung jawab penuh secara hukum jika terjadi pelanggaran di kemudian hari.
                        </label>
                    </div>
                </div>
            </div>
        </section>

        <div className="flex gap-4 pt-4">
            <button 
                type="button" 
                onClick={() => navigate('/seller/dashboard')}
                className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-all"
            >
                Batal
            </button>
            <button 
                type="submit" 
                disabled={loading}
                className="flex-[2] py-4 bg-brand hover:bg-brand-dark text-white rounded-2xl font-black text-lg shadow-xl shadow-brand/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
                {loading ? 'Menerbitkan Jasa...' : (
                    <><Save className="h-5 w-5" /> Terbitkan Jasa Sekarang</>
                )}
            </button>
        </div>
      </form>
    </div>
  );
}
