import { BookOpen, Compass, HeartHandshake, Sparkles } from 'lucide-react';
import { FOOD_ASSETS } from '../data/seedCategories';
import type { AppRoute } from '../components/Navbar';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-sm font-medium text-[#4F6647] mb-2">Tentang Kami</p>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-5xl font-bold text-[#292929] leading-tight mb-4">
            Menghadirkan Kehangatan Dapur Nusantara ke Setiap Rumah
          </h1>
          <p className="text-sm sm:text-base text-[#5C564E] leading-relaxed mb-6">
            <strong>Dapur Rasa</strong> lahir dari keyakinan bahwa memasak hidangan
            istimewa setiap hari tidak harus rumit. Kami menyusun resep masakan Indonesia
            dan internasional yang terukur jelas, ramah untuk pemula maupun anak kos,
            serta dilengkapi kalkulator porsi otomatis dan estimasi biaya bahan dalam
            Rupiah.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="px-6 py-3 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors min-h-[44px]"
            >
              Jelajahi Resep
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pantry')}
              className="px-6 py-3 rounded-xl bg-white border border-[#E9DFCE] text-[#292929] text-sm font-semibold hover:bg-[#F6EFE3] transition-colors min-h-[44px]"
            >
              Coba Isi Kulkasmu
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden border border-[#E9DFCE] aspect-[4/3] lg:h-full bg-[#F6EFE3]">
            <img
              src={FOOD_ASSETS.hero}
              alt="Meja makan keluarga bersama Dapur Rasa"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-6 sm:p-7">
          <Compass className="w-6 h-6 text-[#B4532E] mb-4" aria-hidden="true" />
          <h2 className="font-['Playfair_Display'] text-xl font-bold text-[#292929] mb-2">
            Visi Kami
          </h2>
          <p className="text-sm text-[#5C564E] leading-relaxed">
            Menjadi teman memasak digital paling tepercaya di Indonesia yang menjaga
            kelestarian cita rasa kuliner Nusantara sekaligus membuka inspirasi sajian
            dunia.
          </p>
        </div>

        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-6 sm:p-7">
          <BookOpen className="w-6 h-6 text-[#4F6647] mb-4" aria-hidden="true" />
          <h2 className="font-['Playfair_Display'] text-xl font-bold text-[#292929] mb-2">
            Misi Kami
          </h2>
          <p className="text-sm text-[#5C564E] leading-relaxed">
            Menyajikan panduan memasak langkah demi langkah yang jelas, takaran bahan yang
            akurat menyesuaikan jumlah porsi, dan perkiraan anggaran belanja yang realistis.
          </p>
        </div>

        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-6 sm:p-7">
          <Sparkles className="w-6 h-6 text-[#B4532E] mb-4" aria-hidden="true" />
          <h2 className="font-['Playfair_Display'] text-xl font-bold text-[#292929] mb-2">
            Inovasi Dapur Harian
          </h2>
          <p className="text-sm text-[#5C564E] leading-relaxed">
            Melalui fitur Isi Kulkasmu, kami membantu rumah tangga dan anak kos mengurangi
            limbah bahan makanan dengan mengolah stok yang ada menjadi masakan lezat.
          </p>
        </div>
      </section>

      <section className="bg-[#F6EFE3] border border-[#E9DFCE] rounded-3xl p-8 sm:p-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4F6647] mb-2">
            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
            <span>Untuk Siapa Dapur Rasa Hadir?</span>
          </div>
          <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929] mb-4">
            Dirancang untuk Semua Tingkat Keahlian Memasak
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#5C564E]">
            <div className="bg-white rounded-2xl border border-[#E9DFCE] p-5">
              <h3 className="font-semibold text-[#292929] mb-1">Ibu Rumah Tangga & Keluarga</h3>
              <p>Inspirasi menu harian bergizi yang variatif dengan perkiraan porsi keluarga.</p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E9DFCE] p-5">
              <h3 className="font-semibold text-[#292929] mb-1">Mahasiswa & Anak Kos</h3>
              <p>Resep cepat 10–15 menit berbiaya hemat yang ramah di kantong mahasiswa.</p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E9DFCE] p-5">
              <h3 className="font-semibold text-[#292929] mb-1">Pemula Belajar Memasak</h3>
              <p>Checklist bahan dan panduan langkah berurutan lengkap dengan tips anti gagal.</p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E9DFCE] p-5">
              <h3 className="font-semibold text-[#292929] mb-1">Pecinta Kuliner</h3>
              <p>Eksplorasi rempah autentik Padang, Jawa, Sunda hingga hidangan Jepang & Korea.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
