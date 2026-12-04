import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useDapurRasa();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] no-print"
    >
      {toasts.map((toast) => {
        const isErr = toast.type === 'error';
        const isInfo = toast.type === 'info';
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm bg-white ${
              isErr
                ? 'border-red-200 text-red-900'
                : isInfo
                  ? 'border-[#E9DFCE] text-[#292929]'
                  : 'border-[#829879]/40 text-[#292929]'
            }`}
          >
            {isErr ? (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            ) : isInfo ? (
              <Info className="w-4 h-4 text-[#B4532E] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#4F6647] shrink-0 mt-0.5" />
            )}
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="text-[#8A8277] hover:text-[#292929] p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
