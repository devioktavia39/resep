import { Heart, Star, Clock } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import { RecipeMedia } from './RecipeMedia';

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite: boolean;
  onToggleFavorite: (recipeId: string) => void;
  onOpenRecipe: (recipeId: string) => void;
}

export function RecipeCard({
  recipe,
  isFavorite,
  onToggleFavorite,
  onOpenRecipe,
}: RecipeCardProps) {
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <article className="group bg-white rounded-2xl border border-[#E9DFCE] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F6EFE3]">
        <button
          type="button"
          onClick={() => onOpenRecipe(recipe.id)}
          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B4532E]"
          aria-label={`Lihat resep ${recipe.title}`}
        >
          <RecipeMedia
            imageUrl={recipe.imageUrl}
            title={recipe.title}
            visualTheme={recipe.visualTheme}
            category={recipe.category}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(recipe.id);
          }}
          aria-label={
            isFavorite
              ? `Hapus ${recipe.title} dari favorit`
              : `Simpan ${recipe.title} ke favorit`
          }
          aria-pressed={isFavorite}
          className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-colors shadow-sm focus-visible:outline-2 focus-visible:outline-[#B4532E] ${
            isFavorite
              ? 'bg-[#B4532E] text-white'
              : 'bg-white/95 text-[#292929] hover:bg-[#FFF9F0] hover:text-[#B4532E]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#4F6647] mb-1.5 truncate">
            {recipe.category}
          </p>
          <h3 className="font-semibold text-base text-[#292929] leading-snug line-clamp-2">
            <button
              type="button"
              onClick={() => onOpenRecipe(recipe.id)}
              className="text-left hover:text-[#B4532E] transition-colors focus-visible:outline-2 focus-visible:outline-[#B4532E] rounded"
            >
              {recipe.title}
            </button>
          </h3>
        </div>

        <div className="pt-3 border-t border-[#F1E9DB] flex items-center justify-between text-xs text-[#5C564E] tabular-nums">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 shrink-0">
              <Clock className="w-3.5 h-3.5 text-[#829879]" aria-hidden="true" />
              {totalMinutes > 0 ? `${totalMinutes} mnt` : 'Instan'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{recipe.difficulty}</span>
          </div>

          <span className="inline-flex items-center gap-1 font-semibold text-[#292929] shrink-0">
            <Star className="w-3.5 h-3.5 text-[#D9825B] fill-[#D9825B]" aria-hidden="true" />
            {recipe.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  );
}
