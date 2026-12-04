import type { Recipe } from '../types/recipe';
import { SEED_RECIPES_PART_1 } from './seedRecipesPart1';
import { SEED_RECIPES_PART_2 } from './seedRecipesPart2';

export const SEED_RECIPES: Recipe[] = [...SEED_RECIPES_PART_1, ...SEED_RECIPES_PART_2];
