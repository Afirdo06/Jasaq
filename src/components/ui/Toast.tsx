import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

// Global toast state
let toastCallback: ((toast: ToastItem) => void) | null = null;

export const toast = {
  success: (message: string) => {
    toastCallback?.({ id: Date.now().toString(), message, type: 'success' });
  },
  error: (message: string) => {
    toastCallback?.({ id: Date.now().toString(), message, type: 'error' });
  },
  info: (message: string) => {
    toastCallback?.({ id: Date.now().toString(), message, type: 'info' });
  },
};

export default function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((item: ToastItem) => {
    setToasts(prev => [...prev, item]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== item.id));
    }, 3500);
  }, []);

  useEffect(() => {
    toastCallback = addToast;
    return () => { toastCallback = null; };
  }, [addToast]);

  const remove = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  const icons = {
    success: <CheckCircle className="h-4 w-4 text-success shrink-0" />,
    error: <XCircle className="h-4 w-4 text-red-500 shrink-0" />,
    info: <Info className="h-4 w-4 text-brand shrink-0" />,
  };

  const bars = {
    success: 'bg-success',
    error: 'bg-red-500',
    info: 'bg-indigo-500',
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 bg-white border border-stone-200 rounded-2xl shadow-[var(--shadow-strong)] shadow-black/10 px-4 py-3.5 min-w-[280px] max-w-[360px] animate-in slide-in-from-bottom-4 fade-in duration-300"
        >
          {icons[t.type]}
          <p className="flex-1 text-sm font-medium text-stone-800 leading-snug">{t.message}</p>
          <button
            onClick={() => remove(t.id)}
            className="text-stone-400 hover:text-stone-600 transition-colors mt-0.5"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <div className={`absolute bottom-0 left-0 h-0.5 ${bars[t.type]} rounded-b-2xl animate-[shrink_3.5s_linear_forwards]`} style={{ width: '100%' }} />
        </div>
      ))}
    </div>
  );
}
