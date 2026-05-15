import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Rocket, ShieldCheck, Star, ArrowLeft, Send, 
  CheckCircle2, Briefcase, User, Link as LinkIcon, FileText,
  Camera, Fingerprint, CreditCard as CardIcon, Upload
} from 'lucide-react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { useApp } from '../../App';

export default function BecomeSeller() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    displayName: user?.name || '',
    bio: '',
    portfolio: '',
    idNumber: '',
    expertise: 'Desain Grafis',
  });

  const [files, setFiles] = useState({
    ktp: null as File | null,
    npwp: null as File | null,
    selfie: null as File | null,
  });

  const [previews, setPreviews] = useState({
    ktp: '',
    npwp: '',
    selfie: '',
  });

  const handleFileChange = (e: any, id: 'ktp' | 'npwp' | 'selfie') => {
    const file = e.target.files?.[0] || null;
    setFiles(prev => ({ ...prev, [id]: file }));
    
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [id]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Create new application object
    const newApplication = {
      id: `APP-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      userId: user?.id,
      name: formData.displayName,
      email: user?.email,
      expertise: formData.expertise,
      idNumber: formData.idNumber,
      bio: formData.bio,
      ktpPhoto: previews.ktp || 'https://images.unsplash.com/photo-1633113088983-12fb3b2fe0ac?auto=format&fit=crop&q=80&w=200', // fallback
      npwpPhoto: previews.npwp || 'https://images.unsplash.com/photo-1633113228445-85217dd96611?auto=format&fit=crop&q=80&w=200',
      selfiePhoto: previews.selfie || 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=200',
      status: 'pending',
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
      avatar: user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`
    };

    // Get existing applications or initialize
    const existingApps = JSON.parse(localStorage.getItem('jasaq_seller_applications') || '[]');
    localStorage.setItem('jasaq_seller_applications', JSON.stringify([newApplication, ...existingApps]));
    
    // Simulate application process
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      // Application is pending admin review
    }, 2000);
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-white">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-6 max-w-md"
        >
          <div className="w-24 h-24 bg-brand/10 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-brand/5 border border-brand/20">
            <ShieldCheck className="h-12 w-12 text-brand" />
          </div>
          <h2 className="text-3xl font-heading font-black text-slate-900">Pendaftaran Terkirim!</h2>
          <p className="text-slate-500 font-medium leading-relaxed">
            Data Anda sedang dalam proses peninjauan oleh tim admin JASAQ. Kami akan memverifikasi dokumen Anda dalam waktu maksimal 1x24 jam.
          </p>
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => navigate('/buyer/dashboard')}
              className="w-full bg-brand text-white py-4 rounded-2xl font-black shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all"
            >
              Kembali ke Dashboard
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const FileUpload = ({ label, icon, id }: { label: string, icon: any, id: 'ktp' | 'npwp' | 'selfie' }) => (
    <div className="space-y-3">
        <label className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            {icon} {label}
        </label>
        <div className="relative group overflow-hidden">
            <input 
                type="file" 
                className="hidden" 
                id={id}
                accept="image/*"
                onChange={(e) => handleFileChange(e, id)}
            />
            <label 
                htmlFor={id}
                className={clsx(
                    "flex flex-col items-center justify-center py-8 border-2 border-dashed rounded-3xl cursor-pointer transition-all h-40 overflow-hidden relative",
                    files[id] ? "bg-brand/5 border-brand" : "bg-slate-50 border-slate-200 hover:border-brand hover:bg-white"
                )}
            >
                {previews[id] ? (
                    <img src={previews[id]} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                ) : files[id] ? (
                    <>
                        <CheckCircle2 className="h-8 w-8 text-brand mb-2" />
                        <p className="text-xs font-bold text-brand">{files[id]?.name}</p>
                    </>
                ) : (
                    <>
                        <Upload className="h-8 w-8 text-slate-300 mb-2 group-hover:text-brand" />
                        <p className="text-xs font-bold text-slate-400 group-hover:text-brand">Upload Foto</p>
                    </>
                )}
            </label>
        </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-slate-50">
      {/* Left side: Information Banner */}
      <div className="hidden lg:flex w-[40%] bg-brand p-16 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
        
        <Link to="/buyer/dashboard" className="flex items-center gap-2 font-bold mb-12 hover:opacity-80 transition-all">
          <ArrowLeft className="h-5 w-5" /> Kembali ke Dashboard
        </Link>
        
        <div className="space-y-10 relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-5xl font-heading font-black leading-tight mb-6">
               Verifikasi Identitas <br /> <span className="text-black/20">Keamanan Utama JASAQ.</span>
            </h1>
            <p className="text-white/80 text-lg">Setiap seller di JASAQ harus melalui proses verifikasi KTP & NPWP untuk menjamin keamanan transaksi bagi pembeli.</p>
          </motion.div>

          <div className="space-y-8">
            {[
              { icon: <Fingerprint />, title: "Verifikasi KYB/KYC", desc: "Data Anda aman dan terenkripsi dalam sistem kami." },
              { icon: <ShieldCheck />, title: "Marketplace Terpercaya", desc: "Verifikasi membangun kepercayaan lebih tinggi bagi pembeli." },
              { icon: <Star />, title: "Kualitas Prioritas", desc: "Kami mengkurasi setiap seller yang bergabung." }
            ].map((f, i) => (
              <div key={i} className="flex gap-4">
                <div className="p-3 bg-white/10 rounded-2xl h-fit">{f.icon}</div>
                <div>
                  <h4 className="font-heading font-black text-white">{f.title}</h4>
                  <p className="text-sm text-white/60">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3 p-4 bg-black/10 rounded-2xl border border-white/10">
             <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"><CheckCircle2 className="h-5 w-5" /></div>
             <p className="text-xs font-bold leading-relaxed">Data Anda akan ditinjau oleh Admin secara manual.</p>
        </div>
      </div>

      {/* Right side: Application Form */}
      <div className="w-full lg:w-[60%] p-8 md:p-20 flex justify-center overflow-y-auto">
        <div className="max-w-xl w-full">
          <header className="mb-12 text-center lg:text-left">
            <h2 className="text-4xl font-heading font-black text-slate-900 mb-2 tracking-tight">Daftar Menjadi Seller</h2>
            <p className="text-slate-500 font-medium">Lengkapi dokumen di bawah ini dengan foto yang jelas.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-10 pb-20">
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                    <label className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <User className="h-4 w-4 text-brand" /> Nama Profesional
                    </label>
                    <input 
                        required
                        type="text" 
                        placeholder="Contoh: Budi Design"
                        className="w-full px-5 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-bold"
                        value={formData.displayName}
                        onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    />
                </div>

                <div className="space-y-3">
                    <label className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    Bidang Keahlian
                    </label>
                    <select 
                        required
                        className="w-full px-5 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-bold appearance-none"
                        value={formData.expertise}
                        onChange={(e) => setFormData({ ...formData, expertise: e.target.value })}
                    >
                    <option>Desain Grafis</option>
                    <option>Pembuatan Website</option>
                    <option>Video & Animasi</option>
                    <option>Penulisan & Penerjemahan</option>
                    <option>Pemasaran Digital</option>
                    </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                   NIK (Nomor KTP)
                </label>
                <input 
                    required
                    type="text" 
                    placeholder="16 Digit Nomor KTP"
                    className="w-full px-5 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-bold tracking-[0.2em]"
                    value={formData.idNumber}
                    onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FileUpload label="Foto KTP" icon={<CardIcon className="h-4 w-4 text-brand" />} id="ktp" />
                <FileUpload label="Foto NPWP" icon={<FileText className="h-4 w-4 text-brand" />} id="npwp" />
              </div>

              <FileUpload label="Selfie dengan KTP" icon={<Camera className="h-4 w-4 text-brand" />} id="selfie" />

              <div className="space-y-3">
                <label className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand" /> Deskripsi Portfolio / Pengalaman
                </label>
                <textarea 
                    required
                    rows={4}
                    placeholder="Ceritakan sedikit tentang dirimu, pengalaman, dan apa yang membuat jasamu spesial..."
                    className="w-full px-5 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand outline-none transition-all font-medium text-sm"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                ></textarea>
              </div>
            </div>

            <div className="p-6 bg-brand/5 border border-brand/10 rounded-3xl space-y-4">
                <div className="flex items-center gap-2 text-brand font-black text-xs uppercase tracking-tighter">
                   <ShieldCheck className="h-5 w-5" /> Konfirmasi Kebenaran Data
                </div>
                <div className="flex items-start gap-3">
                    <input type="checkbox" required className="mt-1 w-5 h-5 rounded-lg text-brand focus:ring-brand" />
                    <p className="text-[11px] text-brand/70 font-bold leading-relaxed">
                        Saya menjamin bahwa semua data dan dokumen yang saya unggah adalah asli dan benar miliki saya pribadi. Saya bersedia menanggung konsekuensi hukum jika terbukti memalsukan identitas.
                    </p>
                </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-dark text-white py-5 rounded-[2rem] font-black text-xl shadow-2xl shadow-brand/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                    <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                    Memproses Data...
                </>
              ) : (
                <><Send className="h-6 w-6" /> Kirim Permohonan Seller</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
