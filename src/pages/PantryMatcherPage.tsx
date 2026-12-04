import { useMemo, useState } from 'react';
import { CheckCircle2, ChefHat, Clock, Plus, Search, X } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';
import { matchRecipesByIngredients, sanitizePlainText } from '../utils/recipeLogic';
import { RecipeMedia } from '../components/RecipeMedia';

interface PantryMatcherPageProps {
  onOpenRecipe: (recipeId: string) => void;
}

const SUGGESTED_INGREDIENTS = [
  'Ayam',
  'Telur',
  'Wortel',
  'Bawang putih',
  'Bawang merah',
  'Nasi',
  'Daging sapi',
  'Ikan',
  'Cabai',
  'Santan',
  'Kecap manis',
  'Tahu',
  'Udang',
  'Kentang',
];

export function PantryMatcherPage({ onOpenRecipe }: PantryMatcherPageProps) {
  const { recipes } = useDapurRasa();
  const [inputTerm, setInputTerm] = useState('');
  const [tags, setTags] = useState<string[]>(['Ayam', 'Telur', 'Wortel', 'Bawang putih']);
  const [activeSearchTags, setActiveSearchTags] = useState<string[]>([
    'Ayam',
    'Telur',
    'Wortel',
    'Bawang putih',
  ]);

  const addTag = (raw: string) => {
    const clean = sanitizePlainText(raw, 40);
    if (!clean) return;
    const exists = tags.some((t) => t.toLowerCase() === clean.toLowerCase());
    if (!exists) {
      setTags((prev) => [...prev, clean]);
    }
    setInputTerm('');
  };

  const removeTag = (tagToRemove: string) => {
    const next = tags.filter((t) => t !== tagToRemove);
    setTags(next);
    setActiveSearchTags(next);
  };

  const handleFindRecipes = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (inputTerm.trim()) {
      const clean = sanitizePlainText(inputTerm, 40);
      if (clean && !tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
        const next = [...tags, clean];
        setTags(next);
        setActiveSearchTags(next);
        setInputTerm('');
        return;
      }
    }
    setActiveSearchTags(tags);
  };

  const matches = useMemo(
    () => matchRecipesByIngredients(recipes, activeSearchTags),
    [recipes, activeSearchTags]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header & Input Panel */}
      <div className="bg-white border border-[#E9DFCE] rounded-3xl p-6 sm:p-10 mb-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4F6647] mb-2">
            <ChefHat className="w-4 h-4" aria-hidden="true" />
            <span>Masak dari Bahan yang Ada</span>
          </div>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#292929] mb-3">
            Isi Kulkasmu, Temukan Ide Masakanmu!
          </h1>
          <p className="text-sm sm:text-base text-[#5C564E] leading-relaxed mb-6">
            Masukkan bahan-bahan makanan yang saat ini ada di kulkas atau lemari dapurmu.
            Kami akan mencocokkan resep terbaik lengkap dengan daftar bahan yang sudah
            siap dan yang masih perlu dilengkapi.
          </p>
        </div>

        {/* Add Ingredient Input */}
        <form onSubmit={handleFindRecipes} className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="flex-1 flex gap-2">
            <label htmlFor="pantry-input" className="sr-only">
              Masukkan nama bahan makanan
            </label>
            <input
              id="pantry-input"
              type="text"
              value={inputTerm}
              onChange={(e) => setInputTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputTerm.trim()) {
                  e.preventDefault();
                  addTag(inputTerm);
                }
              }}
              placeholder="Ketik bahan, misal: Ayam, Tahu, Wortel, Bawang putih..."
              className="flex-1 px-4 py-3 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] placeholder:text-[#8A8277] focus:outline-none focus:border-[#B4532E] min-h-[46px]"
            />
            <button
              type="button"
              onClick={() => addTag(inputTerm)}
              disabled={!inputTerm.trim()}
              className="px-4 py-3 rounded-xl bg-[#F6EFE3] border border-[#E9DFCE] text-sm font-semibold text-[#292929] hover:bg-[#EDE2D0] disabled:opacity-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[46px]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Tambah
            </button>
          </div>

          <button
            type="submit"
            onClick={() => handleFindRecipes()}
            className="px-6 py-3 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 min-h-[46px]"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            Temukan Resep
          </button>
        </form>

        {/* Active Ingredient Tags */}
        <div className="mb-5">
          <span className="block text-xs font-semibold text-[#5C564E] mb-2">
            Bahan di Kulkasmu ({tags.length}):
          </span>
          {tags.length === 0 ? (
            <p className="text-sm text-[#8A8277]">
              Belum ada bahan dipilih. Tambahkan bahan di atas atau pilih saran bahan di
              bawah.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2" data-testid="pantry-tags">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Hapus bahan ${tag}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#292929] text-white text-sm font-medium hover:bg-[#3E3E3E] transition-colors min-h-[38px]"
                >
                  <span>{tag}</span>
                  <X className="w-3.5 h-3.5 text-[#D9825B]" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Add Suggestions */}
        <div className="pt-4 border-t border-[#F1E9DB]">
          <span className="block text-xs font-medium text-[#5C564E] mb-2">
            Tambah cepat bahan populer:
          </span>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_INGREDIENTS.map((sug) => {
              const selected = tags.some((t) => t.toLowerCase() === sug.toLowerCase());
              return (
                <button
                  key={sug}
                  type="button"
                  disabled={selected}
                  onClick={() => addTag(sug)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors min-h-[34px] ${
                    selected
                      ? 'bg-[#F6EFE3] border-[#E9DFCE] text-[#9A9287] cursor-default'
                      : 'bg-[#FFF9F0] border-[#E9DFCE] text-[#292929] hover:border-[#B4532E] hover:text-[#B4532E]'
                  }`}
                >
                  + {sug}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Matching Results */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929]">
            Rekomendasi Resep ({matches.length})
          </h2>
          {activeSearchTags.length > 0 && (
            <p className="text-sm text-[#5C564E]">
              Diurutkan berdasarkan persentase kecocokan tertinggi
            </p>
          )}
        </div>

        {activeSearchTags.length === 0 ? (
          <div className="bg-white border border-[#E9DFCE] rounded-2xl p-10 text-center text-sm text-[#5C564E]">
            Masukkan minimal satu bahan makanan lalu klik <strong>Temukan Resep</strong>{' '}
            untuk melihat rekomendasi hidangan.
          </div>
        ) : matches.length === 0 ? (
          <div className="bg-white border border-[#E9DFCE] rounded-2xl p-10 text-center">
            <p className="text-base font-semibold text-[#292929] mb-2">
              Belum ada resep yang cocok dengan kombinasi bahan tersebut
            </p>
            <p className="text-sm text-[#5C564E]">
              Coba masukkan bahan umum seperti ayam, telur, bawang putih, nasi, atau cabai.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="pantry-results">
            {matches.map((item) => {
              const totalTime =
                item.recipe.prepTimeMinutes + item.recipe.cookTimeMinutes;
              return (
                <article
                  key={item.recipe.id}
                  className="bg-white border border-[#E9DFCE] rounded-2xl overflow-hidden flex flex-col sm:flex-row transition-shadow hover:shadow-md"
                >
                  <div className="sm:w-48 md:w-52 shrink-0 aspect-[4/3] sm:aspect-auto bg-[#F6EFE3]">
                    <RecipeMedia
                      imageUrl={item.recipe.imageUrl}
                      title={item.recipe.title}
                      visualTheme={item.recipe.visualTheme}
                      category={item.recipe.category}
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5 tabular-nums">
                        <span className="text-xs font-bold text-[#4F6647]">
                          {item.matchPercentage}% Cocok
                        </span>
                        <span className="text-xs text-[#5C564E] inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#829879]" aria-hidden="true" />
                          {totalTime} mnt
                        </span>
                      </div>

                      <h3 className="font-bold text-lg text-[#292929] mb-3">
                        {item.recipe.title}
                      </h3>

                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="font-semibold text-[#4F6647] inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Bahan tersedia ({item.availableIngredients.length}):
                          </span>
                          <p className="text-[#292929] mt-0.5 leading-relaxed">
                            {item.availableIngredients.map((i) => i.name).join(', ')}
                          </p>
                        </div>

                        {item.missingIngredients.length > 0 && (
                          <div>
                            <span className="font-semibold text-[#B4532E]">
                              Masih perlu ({item.missingIngredients.length}):
                            </span>
                            <p className="text-[#5C564E] mt-0.5 leading-relaxed">
                              {item.missingIngredients.map((i) => i.name).join(', ')}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenRecipe(item.recipe.id)}
                      className="w-full py-2.5 rounded-xl bg-[#292929] text-white text-sm font-semibold hover:bg-[#B4532E] transition-colors min-h-[42px]"
                    >
                      Lihat Resep
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
