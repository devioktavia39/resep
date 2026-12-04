import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  onSelectCategory: (categoryName: string) => void;
}

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  const popularCats = [
    'Masakan Nusantara',
    'Masakan Jawa',
    'Masakan Padang',
    'Olahan Ayam',
    'Aneka Sambal',
    'Kue dan Dessert',
  ];

  return (
    <footer className="bg-[#292929] text-[#EAE2D6] mt-20 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <span className="font-['Playfair_Display'] text-2xl font-bold text-white block mb-3">
            Dapur Rasa
          </span>
          <p className="text-sm text-[#CFC6B8] leading-relaxed mb-4">
            Inspirasi Masakan, Cita Rasa Istimewa. Platform digital yang menyajikan resep
            masakan Nusantara dan internasional lengkap dengan takaran porsi otomatis dan
            panduan langkah memasak.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Navigasi</h3>
          <ul className="space-y-2.5 text-sm text-[#CFC6B8]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-white transition-colors"
              >
                Beranda
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="hover:text-white transition-colors"
              >
                Jelajahi Resep
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="hover:text-white transition-colors"
              >
                Kategori Masakan
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('pantry')}
                className="hover:text-white transition-colors"
              >
                Masak dari Bahan (Isi Kulkas)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('favorites')}
                className="hover:text-white transition-colors"
              >
                Resep Favorit
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-white transition-colors"
              >
                Tentang Kami
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Kategori Resep</h3>
          <ul className="space-y-2.5 text-sm text-[#CFC6B8]">
            {popularCats.map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="hover:text-white transition-colors text-left"
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Kontak & Komunitas</h3>
          <ul className="space-y-2.5 text-sm text-[#CFC6B8]">
            <li>Email: halo@dapurrasa.id</li>
            <li>WhatsApp Redaksi: +62 812-3456-7890</li>
            <li>Jakarta Selatan, Indonesia</li>
          </ul>
          <div className="mt-5 flex items-center gap-4 text-sm text-[#D9825B]">
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:text-white transition-colors"
            >
              Instagram @dapurrasa.id
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:text-white transition-colors"
            >
              YouTube Dapur Rasa
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A89F92]">
          <p>© {new Date().getFullYear()} Dapur Rasa. Seluruh hak cipta dilindungi.</p>
          <p>Disusun dengan standar kuliner rumahan Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
