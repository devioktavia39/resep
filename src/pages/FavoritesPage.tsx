import { useMemo, useState } from 'react';
import { Heart, Search } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';
import { filterAndSortRecipes } from '../utils/recipeLogic';
import { RecipeCard } from '../components/RecipeCard';

interface FavoritesPageProps {
  onOpenRecipe: (recipeId: string) => void;
  onExplore: () => void;
}

export function FavoritesPage({ onOpenRecipe, onExplore }: FavoritesPageProps) {
  const { recipes, categories, favorites, toggleFavorite, firebaseUser } = useDapurRasa();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const favoriteRecipes = useMemo(() => {
    const saved = recipes.filter((r) => favorites.includes(r.id));
    return filterAndSortRecipes(saved, {
      searchQuery,
      category: selectedCategory,
      sortBy: 'terpopuler',
    });
  }, [recipes, favorites, searchQuery, selectedCategory]);

  const categoryOptions = useMemo(
    () => ['Semua', ...categories.map((c) => c.name)],
    [categories]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#292929]">
            Resep Favorit
          </h1>
          <p className="text-sm sm:text-base text-[#5C564E] mt-2">
            {firebaseUser
              ? 'Koleksi resep simpanan akun Anda yang tersinkron di semua perangkat.'
              : 'Koleksi resep yang Anda simpan di perangkat ini. Masuk dengan Google untuk sinkronisasi permanen.'}
          </p>
        </div>
        <span className="text-sm font-semibold text-[#4F6647] tabular-nums">
          {favorites.length} resep tersimpan
        </span>
      </div>

      {favorites.length > 0 && (
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#8A8277] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="favorites-search" className="sr-only">
              Cari di resep favorit
            </label>
            <input
              id="favorites-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari resep favorit..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E] min-h-[42px]"
            />
          </div>
          <label htmlFor="favorites-category" className="sr-only">
            Filter kategori favorit
          </label>
          <select
            id="favorites-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E] min-h-[42px]"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      )}

      {favorites.length === 0 ? (
        <div className="bg-white border border-[#E9DFCE] rounded-3xl p-10 sm:p-14 text-center max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-full bg-[#FFF9F0] border border-[#E9DFCE] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-6 h-6 text-[#B4532E]" aria-hidden="true" />
          </div>
          <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929] mb-2">
            Belum Ada Resep Favorit
          </h2>
          <p className="text-sm text-[#5C564E] mb-6 leading-relaxed">
            Klik ikon hati pada resep yang ingin Anda masak nanti agar mudah ditemukan
            kembali kapan saja.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="px-6 py-3 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors min-h-[44px]"
          >
            Jelajahi Resep Sekarang
          </button>
        </div>
      ) : favoriteRecipes.length === 0 ? (
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-8 text-center text-sm text-[#5C564E]">
          Tidak ada resep favorit yang sesuai dengan kata kunci atau kategori tersebut.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="favorites-grid">
          {favoriteRecipes.map((rec) => (
            <RecipeCard
              key={rec.id}
              recipe={rec}
              isFavorite={true}
              onToggleFavorite={toggleFavorite}
              onOpenRecipe={onOpenRecipe}
            />
          ))}
        </div>
      )}
    </div>
  );
}
