import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateCostForServings,
  filterAndSortRecipes,
  formatRupiah,
  matchRecipesByIngredients,
  scaleQuantity,
  validateRecipeForm,
  validateReviewInput,
} from './recipeLogic';
import type { Recipe } from '../types/recipe';

const sampleRecipes: Recipe[] = [
  {
    id: 'nasi-goreng',
    title: 'Nasi Goreng Kampung',
    slug: 'nasi-goreng',
    description: 'Nasi goreng rumahan klasik dengan bumbu terasi dan telur mata sapi.',
    category: 'Masakan Nusantara',
    subCategories: ['Olahan Ayam'],
    cuisineOrigin: 'Indonesia',
    mainIngredient: 'Nasi',
    visualTheme: 'wok',
    prepTimeMinutes: 10,
    cookTimeMinutes: 15,
    servings: 2,
    difficulty: 'Mudah',
    estimatedCostIdr: 25000,
    servingSuggestion: 'Sajikan hangat dengan kerupuk.',
    cookingTips: 'Gunakan nasi dingin semalam agar tidak lembek.',
    ingredients: [
      { id: '1', name: 'Nasi putih', amount: 400, unit: 'gram' },
      { id: '2', name: 'Telur ayam', amount: 2, unit: 'butir' },
      { id: '3', name: 'Bawang putih', amount: 3, unit: 'siung' },
      { id: '4', name: 'Dada ayam suwir', amount: 100, unit: 'gram' },
      { id: '5', name: 'Garam', amount: null, unit: 'secukupnya' },
    ],
    steps: [
      { stepNumber: 1, title: 'Tumis bumbu', instruction: 'Tumis bawang putih hingga harum.' },
      { stepNumber: 2, title: 'Goreng nasi', instruction: 'Masukkan nasi dan aduk rata.' },
    ],
    rating: 4.8,
    reviewCount: 120,
    views: 5000,
    favoritesCount: 400,
    isFeatured: true,
    createdAt: '2026-01-10T00:00:00Z',
    updatedAt: '2026-01-10T00:00:00Z',
  },
  {
    id: 'sop-wortel-ayam',
    title: 'Sop Ayam Wortel Hangat',
    slug: 'sop-wortel-ayam',
    description: 'Kuah kaldu ayam bening segar dengan potongan wortel manis.',
    category: 'Makanan Berkuah',
    subCategories: ['Olahan Ayam', 'Aneka Sayuran'],
    cuisineOrigin: 'Indonesia',
    mainIngredient: 'Ayam',
    visualTheme: 'soup',
    prepTimeMinutes: 15,
    cookTimeMinutes: 25,
    servings: 4,
    difficulty: 'Mudah',
    estimatedCostIdr: 40000,
    servingSuggestion: 'Nikmati selagi hangat dengan nasi.',
    cookingTips: 'Rebus ayam dengan api kecil agar kaldu jernih.',
    ingredients: [
      { id: '1', name: 'Ayam potong', amount: 500, unit: 'gram' },
      { id: '2', name: 'Wortel', amount: 2, unit: 'buah' },
      { id: '3', name: 'Bawang putih', amount: 4, unit: 'siung' },
      { id: '4', name: 'Telur puyuh', amount: 6, unit: 'butir' },
    ],
    steps: [{ stepNumber: 1, title: 'Rebus kaldu', instruction: 'Didihkan air dan ayam.' }],
    rating: 4.9,
    reviewCount: 80,
    views: 3000,
    favoritesCount: 300,
    isFeatured: false,
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-01T00:00:00Z',
  },
];

test('scaleQuantity scales integer, fraction, and secukupnya proportionally', () => {
  assert.equal(scaleQuantity(400, 2, 4), '800');
  assert.equal(scaleQuantity(2, 4, 1), '1/2');
  assert.equal(scaleQuantity(3, 2, 3), '4 1/2');
  assert.equal(scaleQuantity(null, 2, 6), 'Secukupnya');
});

test('estimateCostForServings scales and formats Rupiah cleanly', () => {
  assert.equal(estimateCostForServings(25000, 2, 4), 50000);
  assert.equal(estimateCostForServings(40000, 4, 2), 20000);
  assert.match(formatRupiah(50000), /Rp\s?50\.000/);
});

test('matchRecipesByIngredients computes exact match percentage and missing list', () => {
  const matches = matchRecipesByIngredients(sampleRecipes, [
    'Ayam',
    'Telur',
    'Wortel',
    'Bawang putih',
  ]);
  assert.equal(matches.length, 2);
  // Sop Ayam Wortel matches all 4/4 = 100%
  assert.equal(matches[0].recipe.id, 'sop-wortel-ayam');
  assert.equal(matches[0].matchPercentage, 100);
  assert.equal(matches[0].missingIngredients.length, 0);
  // Nasi Goreng matches 3/5 (telur, bawang putih, ayam) = 60%
  assert.equal(matches[1].recipe.id, 'nasi-goreng');
  assert.equal(matches[1].matchPercentage, 60);
  assert.equal(matches[1].missingIngredients.length, 2);
});

test('filterAndSortRecipes filters by category, duration, and sorts correctly', () => {
  const byDuration = filterAndSortRecipes(sampleRecipes, { maxDurationMinutes: 30 });
  assert.equal(byDuration.length, 1);
  assert.equal(byDuration[0].id, 'nasi-goreng');

  const byNewest = filterAndSortRecipes(sampleRecipes, { sortBy: 'terbaru' });
  assert.equal(byNewest[0].id, 'sop-wortel-ayam');

  const bySubCat = filterAndSortRecipes(sampleRecipes, { category: 'Aneka Sayuran' });
  assert.equal(bySubCat.length, 1);
  assert.equal(bySubCat[0].id, 'sop-wortel-ayam');
});

test('validation helpers reject empty or out-of-range inputs', () => {
  assert.ok(validateReviewInput(0, 'Bagus') !== null);
  assert.ok(validateReviewInput(5, 'ok') !== null);
  assert.equal(validateReviewInput(5, 'Sangat lezat dan mudah diikuti!'), null);

  assert.ok(
    validateRecipeForm({
      title: '',
      description: 'Terlalu pendek',
      category: 'Masakan Nusantara',
      mainIngredient: 'Ayam',
      servings: 2,
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      estimatedCostIdr: 20000,
      ingredientsCount: 1,
      stepsCount: 1,
    }) !== null
  );
});
