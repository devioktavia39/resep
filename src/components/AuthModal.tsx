import { X, ShieldCheck } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const { loginWithGoogle } = useDapurRasa();

  if (!open) return null;

  const handleGoogleLogin = async () => {
    const ok = await loginWithGoogle();
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white border border-[#E9DFCE] rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog masuk"
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-[#5C564E] hover:bg-[#FFF9F0] hover:text-[#292929]"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="text-xs font-semibold text-[#4F6647] mb-1">Akun Dapur Rasa</p>
        <h2
          id="auth-modal-title"
          className="font-['Playfair_Display'] text-2xl font-bold text-[#292929] mb-2"
        >
          Masuk atau Daftar Akun
        </h2>
        <p className="text-sm text-[#5C564E] leading-relaxed mb-6">
          Masuk dalam satu klik menggunakan akun Google Anda untuk menyimpan resep
          favorit secara permanen, menulis ulasan, melihat riwayat memasak, dan mengelola
          profil dapur.
        </p>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full py-3.5 px-5 rounded-xl bg-[#292929] text-white text-sm font-semibold hover:bg-[#B4532E] transition-colors flex items-center justify-center gap-3 min-h-[48px]"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
          Lanjutkan dengan Google
        </button>

        <div className="mt-5 pt-4 border-t border-[#F1E9DB] flex items-start gap-2.5 text-xs text-[#5C564E]">
          <ShieldCheck className="w-4 h-4 text-[#4F6647] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Pengunjung tanpa masuk tetap dapat menjelajahi seluruh resep dan menyimpan
            favorit sementara di perangkat ini.
          </p>
        </div>
      </div>
    </div>
  );
}
