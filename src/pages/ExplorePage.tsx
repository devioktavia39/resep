import { useEffect, useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';
import { filterAndSortRecipes } from '../utils/recipeLogic';
import type { DifficultyLevel } from '../types/recipe';
import { RecipeCard } from '../components/RecipeCard';

interface ExplorePageProps {
  initialSearchQuery?: string;
  initialCategory?: string;
  onOpenRecipe: (recipeId: string) => void;
}

const MAIN_INGREDIENTS = [
  'Semua',
  'Ayam',
  'Daging Sapi',
  'Ikan',
  'Udang',
  'Telur',
  'Nasi',
  'Mie',
  'Sayuran',
  'Cabai',
  'Tepung Terigu',
];

const DURATION_OPTIONS = [
  { label: 'Semua Durasi', value: 0 },
  { label: 'Cepat (≤ 20 menit)', value: 20 },
  { label: 'Sedang (≤ 45 menit)', value: 45 },
  { label: '≤ 60 menit', value: 60 },
];

export function ExplorePage({
  initialSearchQuery = '',
  initialCategory = 'Semua',
  onOpenRecipe,
}: ExplorePageProps) {
  const { recipes, categories, favorites, toggleFavorite, loadingData } = useDapurRasa();
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'Semua');
  const [mainIngredient, setMainIngredient] = useState('Semua');
  const [maxDuration, setMaxDuration] = useState<number>(0);
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'Semua'>('Semua');
  const [sortBy, setSortBy] = useState<'terpopuler' | 'terbaru' | 'rating'>('terpopuler');
  const [visibleCount, setVisibleCount] = useState(12);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'Semua');
    setVisibleCount(12);
  }, [initialCategory]);

  const categoryNames = useMemo(() => {
    const names = categories.map((c) => c.name);
    if (!names.includes('Makanan Pedas')) names.push('Makanan Pedas');
    return ['Semua', ...names];
  }, [categories]);

  const filteredRecipes = useMemo(
    () =>
      filterAndSortRecipes(recipes, {
        searchQuery,
        category: selectedCategory,
        mainIngredient,
        maxDurationMinutes: maxDuration > 0 ? maxDuration : null,
        difficulty,
        sortBy,
      }),
    [recipes, searchQuery, selectedCategory, mainIngredient, maxDuration, difficulty, sortBy]
  );

  const visibleRecipes = filteredRecipes.slice(0, visibleCount);
  const hasMore = visibleCount < filteredRecipes.length;

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setMainIngredient('Semua');
    setMaxDuration(0);
    setDifficulty('Semua');
    setSortBy('terpopuler');
    setVisibleCount(12);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#292929]">
          Jelajahi Resep
        </h1>
        <p className="text-sm sm:text-base text-[#5C564E] mt-2">
          Telusuri seluruh koleksi resep Nusantara dan internasional dengan penyaringan cepat.
        </p>
      </div>

      {/* Search & Sort Top Bar */}
      <div className="bg-white border border-[#E9DFCE] rounded-2xl p-4 sm:p-5 mb-8 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search
            className="w-5 h-5 text-[#8A8277] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="explore-search-input" className="sr-only">
            Cari resep berdasarkan nama atau bahan
          </label>
          <input
            id="explore-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(12);
            }}
            placeholder="Cari nama masakan atau bahan (contoh: Rendang, Ayam, Kemangi)..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] placeholder:text-[#8A8277] focus:outline-none focus:border-[#B4532E] min-h-[44px]"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E9DFCE] bg-[#FFF9F0] text-sm font-medium text-[#292929] min-h-[44px]"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            Filter
          </button>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <label htmlFor="explore-sort" className="text-xs font-medium text-[#5C564E] whitespace-nowrap">
              Urutkan:
            </label>
            <select
              id="explore-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'terpopuler' | 'terbaru' | 'rating')
              }
              className="px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E] min-h-[44px]"
            >
              <option value="terpopuler">Terpopuler</option>
              <option value="terbaru">Terbaru</option>
              <option value="rating">Rating Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Filter Sidebar (Desktop always visible, Mobile collapsible) */}
        <aside
          className={`lg:col-span-3 bg-white border border-[#E9DFCE] rounded-2xl p-5 space-y-6 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#F1E9DB]">
            <h2 className="text-sm font-bold text-[#292929] inline-flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#B4532E]" aria-hidden="true" />
              Saring Resep
            </h2>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-medium text-[#B4532E] hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div>
            <label
              htmlFor="filter-category"
              className="block text-xs font-semibold text-[#5C564E] mb-2"
            >
              Kategori
            </label>
            <select
              id="filter-category"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setVisibleCount(12);
              }}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E] min-h-[44px]"
            >
              {categoryNames.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-ingredient"
              className="block text-xs font-semibold text-[#5C564E] mb-2"
            >
              Bahan Utama
            </label>
            <select
              id="filter-ingredient"
              value={mainIngredient}
              onChange={(e) => {
                setMainIngredient(e.target.value);
                setVisibleCount(12);
              }}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E] min-h-[44px]"
            >
              {MAIN_INGREDIENTS.map((ing) => (
                <option key={ing} value={ing}>
                  {ing}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#5C564E] mb-2">
              Durasi Memasak
            </span>
            <div className="space-y-1.5">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setMaxDuration(opt.value);
                    setVisibleCount(12);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors min-h-[40px] ${
                    maxDuration === opt.value
                      ? 'bg-[#292929] text-white font-medium'
                      : 'bg-[#FFF9F0] text-[#292929] hover:bg-[#F6EFE3]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#5C564E] mb-2">
              Tingkat Kesulitan
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['Semua', 'Mudah', 'Sedang', 'Sulit'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setDifficulty(lvl);
                    setVisibleCount(12);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors min-h-[40px] ${
                    difficulty === lvl
                      ? 'bg-[#B4532E] text-white'
                      : 'bg-[#FFF9F0] text-[#292929] border border-[#E9DFCE] hover:bg-[#F6EFE3]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-5 text-sm text-[#5C564E] tabular-nums">
            <span>
              Menampilkan <strong className="text-[#292929]">{visibleRecipes.length}</strong>{' '}
              dari <strong className="text-[#292929]">{filteredRecipes.length}</strong> resep
            </span>
            {selectedCategory !== 'Semua' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('Semua')}
                className="text-xs text-[#B4532E] hover:underline"
              >
                Kategori: {selectedCategory} ×
              </button>
            )}
          </div>

          {loadingData && recipes.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-[#E9DFCE] h-72 animate-pulse"
                />
              ))}
            </div>
          ) : filteredRecipes.length === 0 ? (
            <div className="bg-white border border-[#E9DFCE] rounded-2xl p-10 text-center">
              <h3 className="font-['Playfair_Display'] text-xl font-bold text-[#292929] mb-2">
                Tidak Ada Resep yang Cocok
              </h3>
              <p className="text-sm text-[#5C564E] max-w-md mx-auto mb-6">
                Coba ubah kata kunci pencarian atau atur ulang beberapa filter kategori dan
                durasi memasak.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors"
              >
                Tampilkan Semua Resep
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {visibleRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    isFavorite={favorites.includes(recipe.id)}
                    onToggleFavorite={toggleFavorite}
                    onOpenRecipe={onOpenRecipe}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="px-7 py-3 rounded-xl bg-white border border-[#E9DFCE] text-sm font-semibold text-[#292929] hover:bg-[#F6EFE3] transition-colors min-h-[44px]"
                  >
                    Muat Lebih Banyak ({filteredRecipes.length - visibleCount} resep tersisa)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
