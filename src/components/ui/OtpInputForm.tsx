import { useEffect, useRef, useState, FormEvent } from 'react';
import { AlertTriangle } from 'lucide-react';
import { authApi } from '../../api/auth.api';
import { toast } from './Toast';

const RESEND_COOLDOWN_SECONDS = 60;

interface OtpInputFormProps {
  email: string;
  // Set to false when the caller already triggered a send moments ago (e.g. registration
  // itself dispatches the first code) — the cooldown timer still starts either way.
  autoSend?: boolean;
  onVerified: () => void;
}

export default function OtpInputForm({ email, autoSend = true, onVerified }: OtpInputFormProps) {
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const didAutoSend = useRef(false);

  useEffect(() => {
    if (didAutoSend.current) return;
    didAutoSend.current = true;

    setCooldown(RESEND_COOLDOWN_SECONDS);
    if (autoSend) {
      authApi.sendOtp(email).catch(() => {
        // sendOtp always resolves with a generic success message on the backend;
        // a rejection here means a network/server error, not "email not found".
        toast.error('Gagal mengirim kode. Coba tombol kirim ulang di bawah.');
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0) return;
    setCooldown(RESEND_COOLDOWN_SECONDS);
    try {
      const res = await authApi.sendOtp(email);
      toast.success(res?.message || 'Kode baru telah dikirim.');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengirim ulang kode.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError('Masukkan kode 6 digit.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await authApi.verifyOtp(email, code);
      onVerified();
    } catch (err: any) {
      const msg = err?.message?.code?.[0] || err?.message || 'Kode verifikasi tidak valid.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 font-medium">{error}</p>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="otp-code" className="text-sm font-semibold text-ink">
          Kode Verifikasi
        </label>
        <input
          id="otp-code"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          className="input-field text-center text-2xl tracking-[0.5em] font-semibold"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || code.length !== 6}
        className="w-full btn-primary py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? (
          <>
            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Memverifikasi...
          </>
        ) : (
          'Verifikasi'
        )}
      </button>

      <button
        type="button"
        onClick={handleResend}
        disabled={cooldown > 0}
        className="w-full text-center text-sm font-medium text-brand hover:underline disabled:text-ink-4 disabled:no-underline disabled:cursor-not-allowed"
      >
        {cooldown > 0 ? `Kirim ulang kode (${cooldown}s)` : 'Kirim ulang kode'}
      </button>
    </form>
  );
}
