import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';
import { filterAndSortRecipes } from '../utils/recipeLogic';
import { RecipeMedia } from '../components/RecipeMedia';
import { RecipeCard } from '../components/RecipeCard';
import type { CategoryGroup } from '../types/recipe';

interface CategoriesPageProps {
  onOpenRecipe: (recipeId: string) => void;
  onExploreCategory: (categoryName: string) => void;
}

const GROUPS: { id: CategoryGroup; title: string; subtitle: string }[] = [
  {
    id: 'Indonesia',
    title: 'Masakan Indonesia',
    subtitle: 'Kekayaan kuliner daerah Nusantara dari Sunda, Jawa, Padang, hingga Betawi.',
  },
  {
    id: 'Internasional',
    title: 'Masakan Internasional',
    subtitle: 'Hidangan populer Asia dan Barat yang mudah diadaptasi untuk dapur rumahan.',
  },
  {
    id: 'Lainnya',
    title: 'Berdasarkan Bahan & Jenis Hidangan',
    subtitle: 'Temukan inspirasi cepat dari bahan utama hingga minuman dan pencuci mulut.',
  },
];

export function CategoriesPage({ onOpenRecipe, onExploreCategory }: CategoriesPageProps) {
  const { categories, recipes, favorites, toggleFavorite } = useDapurRasa();
  const [selectedCategoryName, setSelectedCategoryName] = useState<string | null>(null);

  const countByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) {
      counts[cat.name] = filterAndSortRecipes(recipes, { category: cat.name }).length;
    }
    return counts;
  }, [categories, recipes]);

  const previewRecipes = useMemo(() => {
    if (!selectedCategoryName) return [];
    return filterAndSortRecipes(recipes, { category: selectedCategoryName });
  }, [recipes, selectedCategoryName]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="max-w-2xl mb-10">
        <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#292929] mb-3">
          Kategori Masakan
        </h1>
        <p className="text-sm sm:text-base text-[#5C564E] leading-relaxed">
          Jelajahi seluruh koleksi resep Dapur Rasa yang dikelompokkan berdasarkan daerah
          asal, masakan mancanegara, dan bahan utama.
        </p>
      </div>

      {/* Interactive Category Preview Panel when a category is selected */}
      {selectedCategoryName && (
        <section className="mb-14 bg-white border border-[#E9DFCE] rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F1E9DB] mb-6">
            <div>
              <p className="text-xs font-semibold text-[#4F6647] mb-1">Kategori Terpilih</p>
              <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929]">
                {selectedCategoryName} ({previewRecipes.length} Resep)
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onExploreCategory(selectedCategoryName)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors whitespace-nowrap"
              >
                Buka di Katalog
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategoryName(null)}
                className="px-4 py-2.5 rounded-xl border border-[#E9DFCE] text-sm font-medium text-[#5C564E] hover:text-[#292929]"
              >
                Tutup
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {previewRecipes.slice(0, 8).map((rec) => (
              <RecipeCard
                key={rec.id}
                recipe={rec}
                isFavorite={favorites.includes(rec.id)}
                onToggleFavorite={toggleFavorite}
                onOpenRecipe={onOpenRecipe}
              />
            ))}
          </div>
        </section>
      )}

      {/* Category Groups */}
      <div className="space-y-14">
        {GROUPS.map((grp) => {
          const items = categories.filter((c) => c.group === grp.id);
          return (
            <section key={grp.id}>
              <div className="mb-6">
                <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929]">
                  {grp.title}
                </h2>
                <p className="text-sm text-[#5C564E] mt-1">{grp.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((cat) => {
                  const count = countByCategory[cat.name] || 0;
                  const active = selectedCategoryName === cat.name;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryName(cat.name);
                        window.scrollTo({ top: 120, behavior: 'smooth' });
                      }}
                      className={`group text-left bg-white rounded-2xl border overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                        active ? 'border-[#B4532E] ring-1 ring-[#B4532E]' : 'border-[#E9DFCE]'
                      }`}
                    >
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#F6EFE3]">
                        <RecipeMedia
                          imageUrl={cat.imageUrl}
                          title={cat.name}
                          visualTheme={cat.visualTheme}
                          category={cat.group}
                          className="transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <h3 className="font-bold text-lg text-[#292929] group-hover:text-[#B4532E] transition-colors">
                              {cat.name}
                            </h3>
                            <span className="text-xs font-semibold text-[#4F6647] tabular-nums shrink-0">
                              {count} resep
                            </span>
                          </div>
                          <p className="text-sm text-[#5C564E] leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
