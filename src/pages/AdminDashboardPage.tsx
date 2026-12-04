import { useEffect, useMemo, useState } from 'react';
import {
  Database,
  Edit3,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';
import { FOOD_ASSETS } from '../data/seedCategories';
import type {
  Category,
  CategoryGroup,
  CookingStep,
  CuisineOrigin,
  DifficultyLevel,
  IngredientItem,
  Recipe,
  UserProfile,
} from '../types/recipe';
import { formatRupiah, validateRecipeForm } from '../utils/recipeLogic';

interface AdminDashboardPageProps {
  onOpenAuthModal: () => void;
  onBackHome: () => void;
}

type AdminTab = 'recipes' | 'categories' | 'reviews' | 'users';

const PRESET_IMAGES = [
  { label: 'Foto Nasi & Mie Goreng', url: FOOD_ASSETS.nasiGoreng },
  { label: 'Foto Rendang & Daging', url: FOOD_ASSETS.rendang },
  { label: 'Foto Soto & Berkuah', url: FOOD_ASSETS.sotoAyam },
  { label: 'Foto Ikan Bakar & Sambal', url: FOOD_ASSETS.ikanBakar },
  { label: 'Foto Katsu & Dessert', url: FOOD_ASSETS.katsuDessert },
  { label: 'Tanpa Foto (Ilustrasi Editorial)', url: '' },
];

export function AdminDashboardPage({
  onOpenAuthModal,
  onBackHome,
}: AdminDashboardPageProps) {
  const {
    firebaseUser,
    isAdmin,
    recipes,
    categories,
    reviews,
    firestoreSeeded,
    seedCatalogToFirestore,
    saveRecipe,
    deleteRecipe,
    saveCategory,
    deleteCategory,
    deleteReview,
    fetchAllUsersForAdmin,
    setUserAdminStatus,
    fetchNewsletterCountForAdmin,
    showToast,
  } = useDapurRasa();

  const [activeTab, setActiveTab] = useState<AdminTab>('recipes');
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [seeding, setSeeding] = useState(false);

  // Recipe form state
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(null);
  const [showRecipeForm, setShowRecipeForm] = useState(false);
  const [rTitle, setRTitle] = useState('');
  const [rDescription, setRDescription] = useState('');
  const [rCategory, setRCategory] = useState('Masakan Nusantara');
  const [rOrigin, setROrigin] = useState<CuisineOrigin>('Indonesia');
  const [rMainIngredient, setRMainIngredient] = useState('Ayam');
  const [rImageUrl, setRImageUrl] = useState<string>(FOOD_ASSETS.nasiGoreng);
  const [rPrepTime, setRPrepTime] = useState(15);
  const [rCookTime, setRCookTime] = useState(25);
  const [rServings, setRServings] = useState(4);
  const [rDifficulty, setRDifficulty] = useState<DifficultyLevel>('Mudah');
  const [rCost, setRCost] = useState(35000);
  const [rTips, setRTips] = useState('');
  const [rSuggestion, setRSuggestion] = useState('');
  const [rFeatured, setRFeatured] = useState(false);
  const [rIngredients, setRIngredients] = useState<IngredientItem[]>([
    { id: '1', name: '', amount: 250, unit: 'gram' },
  ]);
  const [rSteps, setRSteps] = useState<CookingStep[]>([
    { stepNumber: 1, title: 'Siapkan bahan', instruction: '' },
  ]);
  const [recipeFormError, setRecipeFormError] = useState<string | null>(null);
  const [savingRecipe, setSavingRecipe] = useState(false);

  // Category form state
  const [catName, setCatName] = useState('');
  const [catGroup, setCatGroup] = useState<CategoryGroup>('Indonesia');
  const [catDesc, setCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    fetchAllUsersForAdmin().then(setAdminUsers).catch(() => {});
    fetchNewsletterCountForAdmin().then(setSubscriberCount).catch(() => {});
  }, [isAdmin]);

  // Strict RBAC guard
  if (!firebaseUser || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E9DFCE] rounded-3xl p-8 sm:p-10">
          <div className="w-12 h-12 rounded-full bg-[#FFF9F0] border border-[#E9DFCE] flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6 text-[#B4532E]" aria-hidden="true" />
          </div>
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929] mb-2">
            Akses Terbatas Administrator
          </h1>
          <p className="text-sm text-[#5C564E] mb-6 leading-relaxed">
            {firebaseUser
              ? `Akun ${firebaseUser.email} tidak memiliki hak akses Administrator untuk mengelola katalog Dapur Rasa.`
              : 'Silakan masuk menggunakan akun Administrator terverifikasi untuk membuka dashboard manajemen resep.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {!firebaseUser && (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="px-5 py-2.5 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422]"
              >
                Masuk Administrator
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="px-5 py-2.5 rounded-xl border border-[#E9DFCE] bg-[#FFF9F0] text-sm font-semibold text-[#292929]"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalViews = useMemo(
    () => recipes.reduce((sum, r) => sum + (r.views || 0), 0),
    [recipes]
  );

  const mostPopularRecipe = useMemo(() => {
    return [...recipes].sort((a, b) => b.views - a.views)[0];
  }, [recipes]);

  const filteredAdminRecipes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return recipes;
    return recipes.filter(
      (r) =>
        r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    );
  }, [recipes, searchTerm]);

  const openNewRecipeForm = () => {
    setEditingRecipeId(null);
    setRTitle('');
    setRDescription('');
    setRCategory(categories[0]?.name || 'Masakan Nusantara');
    setROrigin('Indonesia');
    setRMainIngredient('Ayam');
    setRImageUrl(FOOD_ASSETS.nasiGoreng);
    setRPrepTime(15);
    setRCookTime(25);
    setRServings(4);
    setRDifficulty('Mudah');
    setRCost(35000);
    setRTips('');
    setRSuggestion('');
    setRFeatured(false);
    setRIngredients([{ id: 'ing-1', name: '', amount: 250, unit: 'gram' }]);
    setRSteps([{ stepNumber: 1, title: 'Persiapan bumbu', instruction: '' }]);
    setRecipeFormError(null);
    setShowRecipeForm(true);
  };

  const openEditRecipeForm = (rec: Recipe) => {
    setEditingRecipeId(rec.id);
    setRTitle(rec.title);
    setRDescription(rec.description);
    setRCategory(rec.category);
    setROrigin(rec.cuisineOrigin);
    setRMainIngredient(rec.mainIngredient);
    setRImageUrl(rec.imageUrl || '');
    setRPrepTime(rec.prepTimeMinutes);
    setRCookTime(rec.cookTimeMinutes);
    setRServings(rec.servings);
    setRDifficulty(rec.difficulty);
    setRCost(rec.estimatedCostIdr);
    setRTips(rec.cookingTips);
    setRSuggestion(rec.servingSuggestion);
    setRFeatured(rec.isFeatured);
    setRIngredients(rec.ingredients.length > 0 ? rec.ingredients : [{ id: '1', name: '', amount: 1, unit: 'buah' }]);
    setRSteps(rec.steps.length > 0 ? rec.steps : [{ stepNumber: 1, title: 'Langkah 1', instruction: '' }]);
    setRecipeFormError(null);
    setShowRecipeForm(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Pilih file gambar JPG, PNG, atau WebP.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.72);
          setRImageUrl(compressed);
          showToast('Foto hidangan berhasil dimuat dan dikompres.', 'success');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    const validIngredients = rIngredients.filter((i) => i.name.trim().length > 0);
    const validSteps = rSteps
      .filter((s) => s.instruction.trim().length > 0)
      .map((s, idx) => ({
        stepNumber: idx + 1,
        title: s.title.trim() || `Langkah ${idx + 1}`,
        instruction: s.instruction.trim(),
      }));

    const validationError = validateRecipeForm({
      title: rTitle,
      description: rDescription,
      category: rCategory,
      mainIngredient: rMainIngredient,
      servings: rServings,
      prepTimeMinutes: rPrepTime,
      cookTimeMinutes: rCookTime,
      estimatedCostIdr: rCost,
      ingredientsCount: validIngredients.length,
      stepsCount: validSteps.length,
    });

    if (validationError) {
      setRecipeFormError(validationError);
      return;
    }

    setRecipeFormError(null);
    setSavingRecipe(true);

    const existing = recipes.find((r) => r.id === editingRecipeId);
    const ok = await saveRecipe(
      {
        id: editingRecipeId || 'new-recipe',
        title: rTitle,
        slug: '',
        description: rDescription,
        category: rCategory,
        subCategories: [],
        cuisineOrigin: rOrigin,
        mainIngredient: rMainIngredient,
        imageUrl: rImageUrl || undefined,
        visualTheme: 'wok',
        prepTimeMinutes: rPrepTime,
        cookTimeMinutes: rCookTime,
        servings: rServings,
        difficulty: rDifficulty,
        estimatedCostIdr: rCost,
        servingSuggestion: rSuggestion || 'Sajikan selagi hangat.',
        cookingTips: rTips || 'Gunakan bahan segar agar cita rasa maksimal.',
        ingredients: validIngredients,
        steps: validSteps,
        rating: existing?.rating ?? 4.9,
        reviewCount: existing?.reviewCount ?? 1,
        views: existing?.views ?? 1,
        favoritesCount: existing?.favoritesCount ?? 0,
        isFeatured: rFeatured,
      },
      !editingRecipeId
    );
    setSavingRecipe(false);
    if (ok) setShowRecipeForm(false);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (catName.trim().length < 2 || catDesc.trim().length < 5) {
      showToast('Lengkapi nama dan deskripsi kategori.', 'error');
      return;
    }
    const ok = await saveCategory(
      {
        id: editingCatId || 'new-cat',
        name: catName,
        group: catGroup,
        description: catDesc,
        visualTheme: 'wok',
      },
      !editingCatId
    );
    if (ok) {
      setCatName('');
      setCatDesc('');
      setEditingCatId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#4F6647] inline-flex items-center gap-1.5 mb-1">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Panel Manajemen Administrator
          </p>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#292929]">
            Dashboard Admin Dapur Rasa
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!firestoreSeeded && (
            <button
              type="button"
              disabled={seeding}
              onClick={async () => {
                setSeeding(true);
                await seedCatalogToFirestore();
                setSeeding(false);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F6647] text-white text-sm font-semibold hover:bg-[#3F5338] disabled:opacity-60"
            >
              <Database className="w-4 h-4" aria-hidden="true" />
              {seeding ? 'Menyinkronkan...' : 'Sinkronkan 52 Resep ke Firestore'}
            </button>
          )}
          <button
            type="button"
            onClick={openNewRecipeForm}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Tambah Resep Baru
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 tabular-nums">
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-4">
          <p className="text-xs text-[#5C564E]">Total Resep</p>
          <p className="text-2xl font-bold text-[#292929] mt-1">{recipes.length}</p>
        </div>
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-4">
          <p className="text-xs text-[#5C564E]">Total Kategori</p>
          <p className="text-2xl font-bold text-[#292929] mt-1">{categories.length}</p>
        </div>
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-4">
          <p className="text-xs text-[#5C564E]">Pengguna Terdaftar</p>
          <p className="text-2xl font-bold text-[#292929] mt-1">{adminUsers.length || 1}</p>
        </div>
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-4">
          <p className="text-xs text-[#5C564E]">Total Ulasan</p>
          <p className="text-2xl font-bold text-[#292929] mt-1">{reviews.length}</p>
        </div>
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-4">
          <p className="text-xs text-[#5C564E]">Total Kunjungan</p>
          <p className="text-2xl font-bold text-[#292929] mt-1">
            {totalViews.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="bg-white border border-[#E9DFCE] rounded-2xl p-4">
          <p className="text-xs text-[#5C564E]">Pelanggan Buletin</p>
          <p className="text-2xl font-bold text-[#4F6647] mt-1">{subscriberCount}</p>
        </div>
      </div>

      {mostPopularRecipe && (
        <div className="bg-[#F6EFE3] border border-[#E9DFCE] rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div>
            <span className="text-[#5C564E]">Resep Paling Populer: </span>
            <strong className="text-[#292929]">{mostPopularRecipe.title}</strong>
          </div>
          <span className="text-[#4F6647] font-semibold tabular-nums">
            {mostPopularRecipe.views.toLocaleString('id-ID')} kunjungan ·{' '}
            {mostPopularRecipe.favoritesCount} favorit
          </span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E9DFCE] pb-3">
        {(
          [
            { id: 'recipes', label: `Kelola Resep (${recipes.length})` },
            { id: 'categories', label: `Kategori (${categories.length})` },
            { id: 'reviews', label: `Ulasan (${reviews.length})` },
            { id: 'users', label: `Pengguna (${adminUsers.length || 1})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#292929] text-white'
                : 'bg-white border border-[#E9DFCE] text-[#5C564E] hover:text-[#292929]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Recipe Add/Edit Form Modal/Panel */}
      {showRecipeForm && (
        <section className="bg-white border border-[#B4532E]/40 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-[#F1E9DB] mb-6">
            <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929]">
              {editingRecipeId ? 'Edit Resep' : 'Tambah Resep Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setShowRecipeForm(false)}
              className="text-sm font-medium text-[#5C564E] hover:text-[#292929]"
            >
              Batal
            </button>
          </div>

          <form onSubmit={handleSaveRecipe} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Nama Masakan *
                </label>
                <input
                  type="text"
                  required
                  value={rTitle}
                  onChange={(e) => setRTitle(e.target.value)}
                  placeholder="Contoh: Ayam Rica-Rica Kemangi"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Kategori *
                </label>
                <select
                  value={rCategory}
                  onChange={(e) => setRCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Asal Masakan
                </label>
                <select
                  value={rOrigin}
                  onChange={(e) => setROrigin(e.target.value as CuisineOrigin)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                >
                  <option value="Indonesia">Indonesia</option>
                  <option value="Internasional">Internasional</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Bahan Utama *
                </label>
                <input
                  type="text"
                  required
                  value={rMainIngredient}
                  onChange={(e) => setRMainIngredient(e.target.value)}
                  placeholder="Contoh: Ayam, Daging Sapi, Ikan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Deskripsi Singkat *
                </label>
                <textarea
                  rows={2}
                  required
                  value={rDescription}
                  onChange={(e) => setRDescription(e.target.value)}
                  placeholder="Jelaskan cita rasa dan keistimewaan masakan ini..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Foto Hidangan (Pilih Preset atau Unggah)
                </label>
                <select
                  value={
                    PRESET_IMAGES.some((p) => p.url === rImageUrl) ? rImageUrl : '__custom__'
                  }
                  onChange={(e) => {
                    if (e.target.value !== '__custom__') setRImageUrl(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm mb-2"
                >
                  {PRESET_IMAGES.map((p) => (
                    <option key={p.label} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                  {!PRESET_IMAGES.some((p) => p.url === rImageUrl) && (
                    <option value="__custom__">Foto Unggahan Khusus</option>
                  )}
                </select>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E9DFCE] bg-[#FFF9F0] text-xs font-semibold text-[#292929] cursor-pointer hover:bg-[#F6EFE3]">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  Unggah Foto dari Perangkat
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                    Persiapan (mnt)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={rPrepTime}
                    onChange={(e) => setRPrepTime(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                    Memasak (mnt)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={rCookTime}
                    onChange={(e) => setRCookTime(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                    Porsi
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={rServings}
                    onChange={(e) => setRServings(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                    Kesulitan
                  </label>
                  <select
                    value={rDifficulty}
                    onChange={(e) => setRDifficulty(e.target.value as DifficultyLevel)}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                  >
                    <option value="Mudah">Mudah</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Sulit">Sulit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Estimasi Biaya Bahan (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={rCost}
                  onChange={(e) => setRCost(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm tabular-nums"
                />
              </div>

              <div className="flex items-center pt-5">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-[#292929] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rFeatured}
                    onChange={(e) => setRFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#B4532E]"
                  />
                  Jadikan Resep Pilihan Hari Ini
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Tips Memasak
                </label>
                <input
                  type="text"
                  value={rTips}
                  onChange={(e) => setRTips(e.target.value)}
                  placeholder="Tips agar hasil masakan maksimal..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C564E] mb-1.5">
                  Saran Penyajian
                </label>
                <input
                  type="text"
                  value={rSuggestion}
                  onChange={(e) => setRSuggestion(e.target.value)}
                  placeholder="Contoh: Sajikan hangat dengan nasi putih..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                />
              </div>
            </div>

            {/* Dynamic Ingredients */}
            <div className="pt-4 border-t border-[#F1E9DB]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[#292929]">Daftar Bahan</h3>
                <button
                  type="button"
                  onClick={() =>
                    setRIngredients((prev) => [
                      ...prev,
                      { id: `ing-${Date.now()}`, name: '', amount: 1, unit: 'buah' },
                    ])
                  }
                  className="text-xs font-semibold text-[#B4532E] hover:underline"
                >
                  + Tambah Bahan
                </button>
              </div>
              <div className="space-y-2">
                {rIngredients.map((ing, idx) => (
                  <div key={ing.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Nama bahan"
                      value={ing.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRIngredients((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, name: val } : item))
                        );
                      }}
                      className="col-span-6 px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                    />
                    <input
                      type="number"
                      step="0.25"
                      placeholder="Takaran"
                      value={ing.amount ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setRIngredients((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, amount: raw === '' ? null : Number(raw) }
                              : item
                          )
                        );
                      }}
                      className="col-span-2 px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#E9DFCE] text-sm tabular-nums"
                    />
                    <input
                      type="text"
                      placeholder="Satuan"
                      value={ing.unit}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRIngredients((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, unit: val } : item))
                        );
                      }}
                      className="col-span-3 px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setRIngredients((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Hapus baris bahan"
                      className="col-span-1 text-[#8A8277] hover:text-red-600 flex justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Steps */}
            <div className="pt-4 border-t border-[#F1E9DB]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[#292929]">Langkah Memasak</h3>
                <button
                  type="button"
                  onClick={() =>
                    setRSteps((prev) => [
                      ...prev,
                      { stepNumber: prev.length + 1, title: '', instruction: '' },
                    ])
                  }
                  className="text-xs font-semibold text-[#B4532E] hover:underline"
                >
                  + Tambah Langkah
                </button>
              </div>
              <div className="space-y-3">
                {rSteps.map((step, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-start">
                    <input
                      type="text"
                      placeholder={`Judul Langkah ${idx + 1}`}
                      value={step.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRSteps((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                        );
                      }}
                      className="col-span-12 sm:col-span-4 px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Instruksi memasak..."
                      value={step.instruction}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRSteps((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, instruction: val } : item
                          )
                        );
                      }}
                      className="col-span-11 sm:col-span-7 px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setRSteps((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Hapus langkah"
                      className="col-span-1 text-[#8A8277] hover:text-red-600 pt-2 flex justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {recipeFormError && (
              <p className="text-sm text-red-700 font-medium">{recipeFormError}</p>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-[#F1E9DB]">
              <button
                type="button"
                onClick={() => setShowRecipeForm(false)}
                className="px-5 py-2.5 rounded-xl border border-[#E9DFCE] text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingRecipe}
                className="px-6 py-2.5 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] disabled:opacity-60"
              >
                {savingRecipe ? 'Menyimpan...' : 'Simpan Resep'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB 1: RECIPES TABLE */}
      {activeTab === 'recipes' && (
        <div className="bg-white border border-[#E9DFCE] rounded-3xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#F1E9DB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari resep di tabel admin..."
              className="px-4 py-2 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm w-full sm:w-80"
            />
            <span className="text-xs text-[#5C564E] tabular-nums">
              {filteredAdminRecipes.length} resep ditampilkan
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#F1E9DB] text-xs text-[#5C564E] bg-[#FFF9F0]">
                  <th className="py-3 px-4 font-semibold">Nama Resep</th>
                  <th className="py-3 px-4 font-semibold">Kategori</th>
                  <th className="py-3 px-4 font-semibold text-right">Biaya Bahan</th>
                  <th className="py-3 px-4 font-semibold text-right">Durasi</th>
                  <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E9DB] tabular-nums">
                {filteredAdminRecipes.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#FFF9F0]/60">
                    <td className="py-3 px-4 font-medium text-[#292929]">{rec.title}</td>
                    <td className="py-3 px-4 text-[#5C564E]">{rec.category}</td>
                    <td className="py-3 px-4 text-right text-[#292929]">
                      {formatRupiah(rec.estimatedCostIdr)}
                    </td>
                    <td className="py-3 px-4 text-right text-[#5C564E]">
                      {rec.prepTimeMinutes + rec.cookTimeMinutes} mnt
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditRecipeForm(rec)}
                        aria-label={`Edit ${rec.title}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#292929] hover:bg-[#F6EFE3] mr-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRecipe(rec.id)}
                        aria-label={`Hapus ${rec.title}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-4 bg-white border border-[#E9DFCE] rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-bold text-base text-[#292929]">
              {editingCatId ? 'Edit Kategori' : 'Tambah Kategori'}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#5C564E] mb-1">
                Nama Kategori
              </label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C564E] mb-1">
                Kelompok
              </label>
              <select
                value={catGroup}
                onChange={(e) => setCatGroup(e.target.value as CategoryGroup)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
              >
                <option value="Indonesia">Indonesia</option>
                <option value="Internasional">Internasional</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C564E] mb-1">
                Deskripsi
              </label>
              <textarea
                rows={3}
                required
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#B4532E] text-white text-sm font-semibold"
              >
                {editingCatId ? 'Perbarui' : 'Simpan Kategori'}
              </button>
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatName('');
                    setCatDesc('');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[#E9DFCE] text-sm"
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 bg-white border border-[#E9DFCE] rounded-2xl divide-y divide-[#F1E9DB]">
            {categories.map((cat: Category) => (
              <div
                key={cat.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-sm text-[#292929]">
                    {cat.name}{' '}
                    <span className="text-xs font-normal text-[#4F6647]">
                      · {cat.group}
                    </span>
                  </p>
                  <p className="text-xs text-[#5C564E] mt-0.5">{cat.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(cat.id);
                      setCatName(cat.name);
                      setCatGroup(cat.group);
                      setCatDesc(cat.description);
                    }}
                    className="text-xs font-medium text-[#292929] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    className="text-xs font-medium text-red-700 hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: REVIEWS */}
      {activeTab === 'reviews' && (
        <div className="bg-white border border-[#E9DFCE] rounded-2xl divide-y divide-[#F1E9DB]">
          {reviews.map((rev) => (
            <div key={rev.id} className="p-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#292929]">
                  {rev.userName}{' '}
                  <span className="text-xs font-normal text-[#5C564E]">
                    · Rating {rev.rating}/5 · Resep: {rev.recipeId}
                  </span>
                </p>
                <p className="text-sm text-[#5C564E] mt-1">{rev.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteReview(rev.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 shrink-0"
              >
                Hapus
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: USERS */}
      {activeTab === 'users' && (
        <div className="bg-white border border-[#E9DFCE] rounded-2xl divide-y divide-[#F1E9DB]">
          {adminUsers.length === 0 ? (
            <div className="p-6 text-sm text-[#5C564E]">
              Belum ada pengguna terdaftar lainnya di Firestore selain akun Anda.
            </div>
          ) : (
            adminUsers.map((u) => (
              <div
                key={u.uid}
                className="p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-sm text-[#292929]">
                    {u.displayName}{' '}
                    <span className="text-xs font-normal text-[#4F6647]">
                      · {u.role === 'admin' ? 'Administrator' : 'Pengguna'}
                    </span>
                  </p>
                  <p className="text-xs text-[#5C564E]">{u.email}</p>
                </div>
                {u.uid !== firebaseUser.uid && (
                  <button
                    type="button"
                    onClick={async () => {
                      await setUserAdminStatus(u.uid, u.role !== 'admin');
                      const updated = await fetchAllUsersForAdmin();
                      setAdminUsers(updated);
                    }}
                    className="px-3.5 py-1.5 rounded-lg border border-[#E9DFCE] text-xs font-semibold hover:bg-[#FFF9F0]"
                  >
                    {u.role === 'admin' ? 'Cabut Akses Admin' : 'Jadikan Admin'}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
