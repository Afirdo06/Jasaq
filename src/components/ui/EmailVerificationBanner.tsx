import { useState } from 'react';
import { Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import OtpInputForm from './OtpInputForm';
import { toast } from './Toast';

export default function EmailVerificationBanner() {
  const { user, refreshUser } = useApp();
  const [open, setOpen] = useState(false);

  if (!user || user.email_verified_at) return null;

  const handleVerified = async () => {
    toast.success('Email berhasil diverifikasi.');
    setOpen(false);
    await refreshUser();
  };

  return (
    <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-amber-800">
          <Mail className="h-4 w-4 flex-shrink-0" />
          <span>
            Email kamu belum diverifikasi. Beberapa aksi (posting jasa, membuat pesanan) akan diblokir sampai kamu memverifikasinya.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-amber-800 font-semibold underline hover:text-amber-900 whitespace-nowrap"
        >
          {open ? 'Tutup' : 'Verifikasi Sekarang'}
        </button>
      </div>

      {open && (
        <div className="max-w-sm mt-4">
          <OtpInputForm email={user.email} onVerified={handleVerified} />
        </div>
      )}
    </div>
  );
}
