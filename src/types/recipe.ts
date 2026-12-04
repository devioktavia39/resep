export type DifficultyLevel = 'Mudah' | 'Sedang' | 'Sulit';
export type CuisineOrigin = 'Indonesia' | 'Internasional';
export type CategoryGroup = 'Indonesia' | 'Internasional' | 'Lainnya';
export type CookingLevel = 'Pemula' | 'Rumahan' | 'Mahir';
export type UserRole = 'user' | 'admin';

export type VisualTheme =
  | 'wok'
  | 'braise'
  | 'soup'
  | 'grill'
  | 'sambal'
  | 'pastry'
  | 'drink'
  | 'salad';

export interface IngredientItem {
  id: string;
  name: string;
  amount: number | null; // null for "secukupnya"
  unit: string;
  note?: string;
}

export interface CookingStep {
  stepNumber: number;
  title: string;
  instruction: string;
  durationMinutes?: number;
}

export interface Recipe {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  subCategories: string[];
  cuisineOrigin: CuisineOrigin;
  mainIngredient: string;
  imageUrl?: string;
  visualTheme: VisualTheme;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: DifficultyLevel;
  estimatedCostIdr: number;
  servingSuggestion: string;
  cookingTips: string;
  ingredients: IngredientItem[];
  steps: CookingStep[];
  rating: number;
  reviewCount: number;
  views: number;
  favoritesCount: number;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  group: CategoryGroup;
  description: string;
  imageUrl?: string;
  visualTheme: VisualTheme;
  updatedAt: string;
}

export interface Review {
  id: string;
  recipeId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  bio?: string;
  cookingLevel?: CookingLevel;
  favoriteCuisine?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface PantryMatchResult {
  recipe: Recipe;
  matchPercentage: number;
  availableIngredients: IngredientItem[];
  missingIngredients: IngredientItem[];
  matchedTerms: string[];
}

export interface RecipeFilterOptions {
  searchQuery?: string;
  category?: string;
  mainIngredient?: string;
  maxDurationMinutes?: number | null;
  difficulty?: DifficultyLevel | 'Semua';
  sortBy?: 'terbaru' | 'terpopuler' | 'rating';
}
