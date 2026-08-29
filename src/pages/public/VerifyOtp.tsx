import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';
import OtpInputForm from '../../components/ui/OtpInputForm';
import { toast } from '../../components/ui/Toast';

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation() as { state?: { email?: string } };
  const [searchParams] = useSearchParams();
  const email = location.state?.email ?? searchParams.get('email') ?? '';

  const [done, setDone] = useState(false);

  const handleVerified = () => {
    toast.success('Email berhasil diverifikasi.');
    setDone(true);
    setTimeout(() => navigate('/login'), 2000);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6 py-12 bg-surface">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <Link to="/" className="flex items-center gap-2 mb-6">
            <div className="w-7 h-7 bg-brand rounded-lg flex items-center justify-center">
              <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
                <path d="M9 2V9M9 9L15 5.5M9 9L3 5.5" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-lg font-heading font-extrabold text-ink">JASAQ</span>
          </Link>
          <h1 className="text-2xl font-heading font-extrabold text-ink mb-1">Verifikasi Email</h1>
          <p className="text-sm text-ink-3">
            Kode 6 digit telah dikirim ke {email ? <span className="font-semibold text-ink">{email}</span> : 'email kamu'}.
          </p>
        </div>

        {!email ? (
          <div className="p-5 bg-red-50 border border-red-200 rounded-2xl flex gap-3">
            <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-red-700">Email tidak ditemukan</p>
              <p className="text-xs text-red-600 mt-1">
                Buka halaman ini melalui alur pendaftaran, atau masuk ke akunmu lalu minta kode baru dari dashboard.
              </p>
            </div>
          </div>
        ) : done ? (
          <div className="p-5 bg-success/10 border border-success/30 rounded-2xl flex gap-3">
            <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-ink">Email berhasil diverifikasi</p>
              <p className="text-xs text-ink-3 mt-1">Mengalihkan ke halaman masuk...</p>
            </div>
          </div>
        ) : (
          <OtpInputForm email={email} autoSend={false} onVerified={handleVerified} />
        )}

        <Link to="/login" className="mt-6 flex items-center justify-center gap-1.5 text-sm text-ink-3 hover:text-brand transition-colors">
          <ArrowLeft className="h-4 w-4" /> Kembali ke halaman masuk
        </Link>
      </div>
    </div>
  );
}
