import { useMemo, useState } from 'react';
import { ArrowRight, ChefHat, Mail, Search, Sparkles } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';
import { FOOD_ASSETS, POPULAR_HOME_CATEGORIES } from '../data/seedCategories';
import { filterAndSortRecipes } from '../utils/recipeLogic';
import { RecipeCard } from '../components/RecipeCard';
import { RecipeMedia } from '../components/RecipeMedia';
import type { AppRoute } from '../components/Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onSearchRecipes: (query: string) => void;
  onSelectCategory: (categoryName: string) => void;
  onOpenRecipe: (recipeId: string) => void;
}

export function HomePage({
  onNavigate,
  onSearchRecipes,
  onSelectCategory,
  onOpenRecipe,
}: HomePageProps) {
  const { recipes, favorites, toggleFavorite, subscribeNewsletter } = useDapurRasa();
  const [heroQuery, setHeroQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);

  const featuredRecipes = useMemo(() => {
    const featured = recipes.filter((r) => r.isFeatured);
    return (featured.length >= 4 ? featured : recipes).slice(0, 4);
  }, [recipes]);

  const popularRecipes = useMemo(
    () => filterAndSortRecipes(recipes, { sortBy: 'terpopuler' }).slice(0, 4),
    [recipes]
  );

  const newestRecipes = useMemo(
    () => filterAndSortRecipes(recipes, { sortBy: 'terbaru' }).slice(0, 4),
    [recipes]
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchRecipes(heroQuery.trim());
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNewsletter(true);
    const ok = await subscribeNewsletter(newsletterEmail);
    if (ok) setNewsletterEmail('');
    setSubmittingNewsletter(false);
  };

  return (
    <div>
      {/* 1. Editorial Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 lg:pt-12 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 min-w-0 flex flex-col justify-center py-2">
            <p className="text-sm font-medium text-[#4F6647] mb-3">
              Dapur Rasa · Inspirasi Masakan, Cita Rasa Istimewa
            </p>
            <h1 className="font-['Playfair_Display'] text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#292929] leading-[1.12] tracking-tight mb-5">
              Masak Apa Hari Ini?
            </h1>
            <p className="text-base sm:text-lg text-[#5C564E] leading-relaxed max-w-xl mb-8">
              Temukan inspirasi resep lezat, mudah, dan praktis untuk setiap momen di
              dapurmu. Lengkap dengan kalkulator porsi otomatis dan estimasi biaya bahan.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row gap-3 max-w-xl mb-6"
            >
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-5 h-5 text-[#8A8277] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="hero-search-input" className="sr-only">
                  Cari resep masakan atau bahan
                </label>
                <input
                  id="hero-search-input"
                  type="search"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Cari resep, bahan, atau daerah..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white border border-[#E9DFCE] text-sm sm:text-base text-[#292929] placeholder:text-[#8A8277] focus:outline-none focus:border-[#B4532E] shadow-xs min-h-[48px]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 rounded-xl bg-[#B4532E] text-white text-sm sm:text-base font-semibold hover:bg-[#9C4422] transition-colors whitespace-nowrap shrink-0 min-h-[48px]"
              >
                Cari Resep
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#5C564E] tabular-nums">
              <span>{recipes.length}+ Resep Terkurasi</span>
              <span aria-hidden="true">·</span>
              <span>Takaran Porsi Otomatis</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('pantry')}
                className="text-[#B4532E] font-semibold hover:underline inline-flex items-center gap-1"
              >
                Coba Isi Kulkasmu
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <div className="relative w-full rounded-3xl overflow-hidden border border-[#E9DFCE] shadow-sm aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[420px] bg-[#F6EFE3]">
              <img
                src={FOOD_ASSETS.hero}
                alt="Hidangan keluarga Nusantara hangat di meja makan Dapur Rasa"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6 sm:p-8">
                <p className="text-xs text-[#F6EFE3] mb-1">Menu Akhir Pekan</p>
                <p className="font-['Playfair_Display'] text-xl sm:text-2xl font-semibold text-white">
                  Sajian Hangat untuk Meja Makan Keluarga
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Kategori Populer */}
      <section className="bg-white border-y border-[#E9DFCE] py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929]">
                Kategori Populer
              </h2>
              <p className="text-sm sm:text-base text-[#5C564E] mt-1">
                Pilih gaya hidangan sesuai selera dan suasana dapur hari ini.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B4532E] hover:text-[#9C4422] whitespace-nowrap shrink-0"
            >
              Semua Kategori
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {POPULAR_HOME_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.name)}
                className="group text-left bg-[#FFF9F0] rounded-2xl border border-[#E9DFCE] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#B4532E]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F6EFE3]">
                  <RecipeMedia
                    imageUrl={cat.imageUrl}
                    title={cat.name}
                    visualTheme="wok"
                    category={cat.name}
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-sm sm:text-base text-[#292929] group-hover:text-[#B4532E] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#5C564E] mt-0.5">{cat.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Resep Pilihan Hari Ini */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929]">
              Resep Pilihan Hari Ini
            </h2>
            <p className="text-sm sm:text-base text-[#5C564E] mt-1">
              Kurasi spesial redaksi dengan cita rasa teruji di dapur rumahan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B4532E] hover:text-[#9C4422] whitespace-nowrap shrink-0"
          >
            Jelajahi Semua Resep
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favorites.includes(recipe.id)}
              onToggleFavorite={toggleFavorite}
              onOpenRecipe={onOpenRecipe}
            />
          ))}
        </div>
      </section>

      {/* 4. Section Inspirasi: Masak dari Bahan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="bg-[#292929] text-white rounded-3xl p-6 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#D9825B] mb-3">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Fitur Unggulan · Isi Kulkasmu</span>
            </div>
            <h2 className="font-['Playfair_Display'] text-2xl sm:text-4xl font-bold leading-tight mb-4">
              Masak Enak Tidak Harus Ribet!
            </h2>
            <p className="text-sm sm:text-base text-[#DED6CA] leading-relaxed max-w-2xl">
              Temukan resep sederhana menggunakan bahan yang tersedia di dapurmu. Masukkan
              stok bahan seperti ayam, telur, wortel, atau bawang putih dan lihat
              persentase kecocokannya seketika.
            </p>
          </div>
          <div className="lg:col-span-4 min-w-0 flex lg:justify-end">
            <button
              type="button"
              onClick={() => onNavigate('pantry')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-4 rounded-xl bg-[#D9825B] text-[#292929] font-bold text-sm sm:text-base hover:bg-[#E59672] transition-colors whitespace-nowrap shrink-0 min-h-[48px]"
            >
              <ChefHat className="w-5 h-5" aria-hidden="true" />
              Isi Kulkasmu Sekarang
            </button>
          </div>
        </div>
      </section>

      {/* 5. Resep Terpopuler */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929]">
              Resep Terpopuler
            </h2>
            <p className="text-sm sm:text-base text-[#5C564E] mt-1">
              Paling sering dimasak dan disimpan oleh komunitas pecinta kuliner.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favorites.includes(recipe.id)}
              onToggleFavorite={toggleFavorite}
              onOpenRecipe={onOpenRecipe}
            />
          ))}
        </div>
      </section>

      {/* 6. Resep Terbaru */}
      <section className="bg-white border-y border-[#E9DFCE] py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929]">
                Resep Terbaru
              </h2>
              <p className="text-sm sm:text-base text-[#5C564E] mt-1">
                Kreasi hidangan terbaru yang baru saja masuk ke buku resep Dapur Rasa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B4532E] hover:text-[#9C4422] whitespace-nowrap shrink-0"
            >
              Lihat Katalog Lengkap
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newestRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={favorites.includes(recipe.id)}
                onToggleFavorite={toggleFavorite}
                onOpenRecipe={onOpenRecipe}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 lg:pt-16">
        <div className="bg-[#F6EFE3] border border-[#E9DFCE] rounded-3xl p-6 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4F6647] mb-2">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Buletin Mingguan Dapur Rasa</span>
            </div>
            <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929] mb-2">
              Inspirasi Menu Harian Langsung di Kotak Masukmu
            </h2>
            <p className="text-sm sm:text-base text-[#5C564E]">
              Dapatkan kurasi 5 resep mingguan, tips belanja hemat, dan ide bekal praktis
              setiap Jumat pagi.
            </p>
          </div>

          <form
            onSubmit={handleNewsletter}
            className="w-full lg:w-auto flex flex-col sm:flex-row gap-3 min-w-0 lg:min-w-[400px]"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Alamat email untuk berlangganan resep
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="nama@emailkamu.com"
              className="flex-1 min-w-0 px-4 py-3.5 rounded-xl bg-white border border-[#E9DFCE] text-sm text-[#292929] placeholder:text-[#8A8277] focus:outline-none focus:border-[#B4532E] min-h-[48px]"
            />
            <button
              type="submit"
              disabled={submittingNewsletter}
              className="px-6 py-3.5 rounded-xl bg-[#4F6647] text-white text-sm font-semibold hover:bg-[#3F5338] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 min-h-[48px]"
            >
              {submittingNewsletter ? 'Mendaftar...' : 'Langganan Resep'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
