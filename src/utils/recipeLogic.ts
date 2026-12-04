import type {
  DifficultyLevel,
  IngredientItem,
  PantryMatchResult,
  Recipe,
  RecipeFilterOptions,
} from '../types/recipe';

/**
 * Formats Indonesian Rupiah cleanly without decimals.
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Scales an ingredient quantity proportionally when serving count changes.
 * Handles null amounts ("secukupnya") and formats clean kitchen fractions.
 */
export function scaleQuantity(
  baseAmount: number | null,
  baseServings: number,
  targetServings: number
): string {
  if (baseAmount === null || !Number.isFinite(baseAmount)) {
    return 'Secukupnya';
  }
  const safeBaseServings = Math.max(1, baseServings);
  const safeTargetServings = Math.max(1, targetServings);
  const scaled = (baseAmount * safeTargetServings) / safeBaseServings;

  if (scaled <= 0) return '0';

  // Clean kitchen rounding to nearest 0.25 for small quantities, 0.5 for medium, whole for >= 20
  if (scaled >= 20) {
    return String(Math.round(scaled));
  }
  const roundedQuarter = Math.round(scaled * 4) / 4;
  if (Math.abs(roundedQuarter - Math.round(roundedQuarter)) < 0.01) {
    return String(Math.round(roundedQuarter));
  }

  const whole = Math.floor(roundedQuarter);
  const frac = roundedQuarter - whole;
  const fracMap: Record<number, string> = {
    0.25: '1/4',
    0.5: '1/2',
    0.75: '3/4',
  };
  const fracStr = fracMap[Number(frac.toFixed(2))];
  if (fracStr) {
    return whole > 0 ? `${whole} ${fracStr}` : fracStr;
  }
  return roundedQuarter.toFixed(1).replace(/\.0$/, '');
}

/**
 * Scales total recipe estimated cost proportionally to target servings.
 */
export function estimateCostForServings(
  baseCostIdr: number,
  baseServings: number,
  targetServings: number
): number {
  const safeBaseServings = Math.max(1, baseServings);
  const safeTargetServings = Math.max(1, targetServings);
  const scaled = (baseCostIdr * safeTargetServings) / safeBaseServings;
  // Round to nearest 500 IDR for realistic grocery estimate
  return Math.max(500, Math.round(scaled / 500) * 500);
}

/**
 * Normalizes ingredient text for Indonesian kitchen matching.
 */
export function normalizeIngredientTerm(term: string): string {
  return term
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PANTRY_SYNONYMS: Record<string, string[]> = {
  ayam: ['daging ayam', 'dada ayam', 'paha ayam', 'fillet ayam', 'ayam kampung', 'ayam negeri'],
  daging: ['daging sapi', 'sapi', 'sandung lamur', 'has dalam', 'daging cincang'],
  ikan: ['ikan mas', 'ikan kakap', 'ikan nila', 'ikan kembung', 'tongkol', 'salmon', 'bandeng'],
  telur: ['telur ayam', 'telur rebus', 'kuning telur'],
  cabai: ['cabe', 'cabai merah', 'cabai rawit', 'cabe rawit', 'cabai keriting', 'cabai hijau'],
  bawang: ['bawang putih', 'bawang merah', 'bawang bombai'],
  kecap: ['kecap manis', 'kecap asin'],
  mie: ['mi', 'mie kuning', 'mie telur', 'kwetiau', 'spaghetti'],
  nasi: ['beras', 'nasi putih'],
  santan: ['santan kental', 'santan cair', 'kelapa'],
};

function ingredientMatchesUserTerm(ingredientName: string, userTerm: string): boolean {
  const normIng = normalizeIngredientTerm(ingredientName);
  const normUser = normalizeIngredientTerm(userTerm);
  if (!normIng || !normUser) return false;
  if (normIng.includes(normUser) || normUser.includes(normIng)) return true;

  // Check synonym group only when user specifically entered a broad term like "cabai" or "daging"
  const synonyms = PANTRY_SYNONYMS[normUser];
  if (synonyms) {
    return synonyms.some((syn) => normIng.includes(syn));
  }
  return false;
}

/**
 * Core deterministic pantry-matching algorithm ("Isi Kulkasmu").
 * Matches user-entered ingredients against recipe ingredient lists,
 * ignoring universal free staples (air, garam, minyak goreng optional if not entered? No, match all listed ingredients accurately).
 */
export function matchRecipesByIngredients(
  recipes: Recipe[],
  userIngredients: string[]
): PantryMatchResult[] {
  const cleanedUserTerms = Array.from(
    new Set(userIngredients.map(normalizeIngredientTerm).filter((t) => t.length >= 2))
  );

  if (cleanedUserTerms.length === 0) {
    return [];
  }

  const results: PantryMatchResult[] = [];

  for (const recipe of recipes) {
    const availableIngredients: IngredientItem[] = [];
    const missingIngredients: IngredientItem[] = [];
    const matchedTerms = new Set<string>();

    for (const ing of recipe.ingredients) {
      const matchedTerm = cleanedUserTerms.find((term) =>
        ingredientMatchesUserTerm(ing.name, term)
      );
      if (matchedTerm) {
        availableIngredients.push(ing);
        matchedTerms.add(matchedTerm);
      } else {
        missingIngredients.push(ing);
      }
    }

    if (availableIngredients.length === 0) {
      continue;
    }

    const totalCount = Math.max(1, recipe.ingredients.length);
    const matchPercentage = Math.round((availableIngredients.length / totalCount) * 100);

    results.push({
      recipe,
      matchPercentage,
      availableIngredients,
      missingIngredients,
      matchedTerms: Array.from(matchedTerms),
    });
  }

  // Sort by highest matchPercentage, then more matched user terms, then higher rating
  return results.sort((a, b) => {
    if (b.matchPercentage !== a.matchPercentage) {
      return b.matchPercentage - a.matchPercentage;
    }
    if (b.availableIngredients.length !== a.availableIngredients.length) {
      return b.availableIngredients.length - a.availableIngredients.length;
    }
    return b.recipe.rating - a.recipe.rating;
  });
}

/**
 * Filters and sorts recipes for the catalog / explore page.
 */
export function filterAndSortRecipes(
  recipes: Recipe[],
  options: RecipeFilterOptions
): Recipe[] {
  const query = normalizeIngredientTerm(options.searchQuery || '');
  const category = options.category && options.category !== 'Semua' ? options.category : null;
  const mainIng =
    options.mainIngredient && options.mainIngredient !== 'Semua'
      ? normalizeIngredientTerm(options.mainIngredient)
      : null;
  const maxDuration =
    typeof options.maxDurationMinutes === 'number' && options.maxDurationMinutes > 0
      ? options.maxDurationMinutes
      : null;
  const difficulty: DifficultyLevel | null =
    options.difficulty && options.difficulty !== 'Semua' ? options.difficulty : null;

  const filtered = recipes.filter((recipe) => {
    if (query) {
      const titleMatch = normalizeIngredientTerm(recipe.title).includes(query);
      const descMatch = normalizeIngredientTerm(recipe.description).includes(query);
      const catMatch = normalizeIngredientTerm(recipe.category).includes(query);
      const ingMatch = recipe.ingredients.some((i) =>
        normalizeIngredientTerm(i.name).includes(query)
      );
      if (!titleMatch && !descMatch && !catMatch && !ingMatch) return false;
    }

    if (category) {
      const inMain = recipe.category.toLowerCase() === category.toLowerCase();
      const inSub = recipe.subCategories.some(
        (sub) => sub.toLowerCase() === category.toLowerCase()
      );
      if (!inMain && !inSub) return false;
    }

    if (mainIng) {
      const matchesMain = normalizeIngredientTerm(recipe.mainIngredient).includes(mainIng);
      const matchesList = recipe.ingredients.some((i) =>
        normalizeIngredientTerm(i.name).includes(mainIng)
      );
      if (!matchesMain && !matchesList) return false;
    }

    if (maxDuration !== null) {
      const total = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
      if (total > maxDuration) return false;
    }

    if (difficulty && recipe.difficulty !== difficulty) {
      return false;
    }

    return true;
  });

  const sortBy = options.sortBy || 'terpopuler';
  return [...filtered].sort((a, b) => {
    if (sortBy === 'terbaru') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === 'rating') {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.reviewCount - a.reviewCount;
    }
    // terpopuler
    const popA = a.views + a.favoritesCount * 3;
    const popB = b.views + b.favoritesCount * 3;
    return popB - popA;
  });
}

/**
 * Sanitizes plain text input by trimming and collapsing unsafe control characters.
 */
export function sanitizePlainText(input: string, maxLength = 500): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates review submission payload.
 */
export function validateReviewInput(rating: number, comment: string): string | null {
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return 'Silakan pilih rating antara 1 hingga 5 bintang.';
  }
  const clean = sanitizePlainText(comment, 600);
  if (clean.length < 3) {
    return 'Ulasan minimal harus terdiri dari 3 karakter.';
  }
  return null;
}

/**
 * Validates recipe creation / update input in Admin Dashboard.
 */
export function validateRecipeForm(data: {
  title: string;
  description: string;
  category: string;
  mainIngredient: string;
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  estimatedCostIdr: number;
  ingredientsCount: number;
  stepsCount: number;
}): string | null {
  if (sanitizePlainText(data.title, 120).length < 2) {
    return 'Nama resep wajib diisi (minimal 2 karakter).';
  }
  if (sanitizePlainText(data.description, 600).length < 10) {
    return 'Deskripsi resep wajib diisi (minimal 10 karakter).';
  }
  if (!data.category.trim()) {
    return 'Kategori resep wajib dipilih.';
  }
  if (!data.mainIngredient.trim()) {
    return 'Bahan utama wajib diisi.';
  }
  if (!Number.isFinite(data.servings) || data.servings < 1 || data.servings > 100) {
    return 'Jumlah porsi harus antara 1 dan 100.';
  }
  if (data.prepTimeMinutes < 0 || data.cookTimeMinutes < 0) {
    return 'Durasi memasak tidak boleh negatif.';
  }
  if (data.estimatedCostIdr < 0) {
    return 'Estimasi biaya bahan tidak boleh negatif.';
  }
  if (data.ingredientsCount < 1) {
    return 'Resep harus memiliki minimal 1 bahan.';
  }
  if (data.stepsCount < 1) {
    return 'Resep harus memiliki minimal 1 langkah memasak.';
  }
  return null;
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80) || 'resep-baru';
}
