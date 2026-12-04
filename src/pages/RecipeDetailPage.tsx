import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Heart,
  Lightbulb,
  Minus,
  Plus,
  Printer,
  Share2,
  Star,
  Trash2,
  Users,
  Utensils,
} from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';
import {
  estimateCostForServings,
  formatRupiah,
  scaleQuantity,
  validateReviewInput,
} from '../utils/recipeLogic';
import { RecipeMedia } from '../components/RecipeMedia';
import { RecipeCard } from '../components/RecipeCard';

interface RecipeDetailPageProps {
  recipeId: string;
  onBack: () => void;
  onOpenRecipe: (recipeId: string) => void;
  onOpenAuthModal: () => void;
}

export function RecipeDetailPage({
  recipeId,
  onBack,
  onOpenRecipe,
  onOpenAuthModal,
}: RecipeDetailPageProps) {
  const {
    recipes,
    reviews,
    favorites,
    firebaseUser,
    isAdmin,
    toggleFavorite,
    recordHistory,
    addReview,
    deleteReview,
    showToast,
  } = useDapurRasa();

  const recipe = useMemo(
    () => recipes.find((r) => r.id === recipeId) || recipes[0],
    [recipes, recipeId]
  );

  const [servings, setServings] = useState<number>(recipe?.servings || 2);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  // Review form state
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!recipe) return;
    setServings(recipe.servings);
    setCheckedIngredients({});
    setCompletedSteps({});
    recordHistory(recipe.id);
    window.scrollTo(0, 0);
  }, [recipe?.id]);

  if (!recipe) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-[#5C564E] mb-4">Resep tidak ditemukan.</p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-[#B4532E] text-white text-sm font-semibold"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  const isFav = favorites.includes(recipe.id);
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const scaledCost = estimateCostForServings(
    recipe.estimatedCostIdr,
    recipe.servings,
    servings
  );

  const completedStepsCount = recipe.steps.filter((s) => completedSteps[s.stepNumber]).length;
  const cookingProgressPct = Math.round(
    (completedStepsCount / Math.max(1, recipe.steps.length)) * 100
  );

  const recipeReviews = useMemo(
    () => reviews.filter((rev) => rev.recipeId === recipe.id),
    [reviews, recipe.id]
  );

  const similarRecipes = useMemo(() => {
    return recipes
      .filter(
        (r) =>
          r.id !== recipe.id &&
          (r.category === recipe.category || r.cuisineOrigin === recipe.cuisineOrigin)
      )
      .slice(0, 3);
  }, [recipes, recipe]);

  const handleShare = async () => {
    const shareText = `Resep ${recipe.title} di Dapur Rasa — ${window.location.href}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${recipe.title} — Dapur Rasa`,
          text: recipe.description,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast('Tautan resep disalin ke papan klip!', 'success');
      }
    } catch {
      showToast('Tautan siap dibagikan.', 'info');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateReviewInput(reviewRating, reviewComment);
    if (err) {
      setReviewError(err);
      return;
    }
    setReviewError(null);
    setSubmittingReview(true);
    const ok = await addReview(recipe.id, reviewRating, reviewComment);
    if (ok) {
      setReviewComment('');
      setReviewRating(5);
    }
    setSubmittingReview(false);
  };

  return (
    <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 no-print">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5C564E] hover:text-[#292929] min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Daftar Resep
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(recipe.id)}
            aria-pressed={isFav}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors min-h-[42px] ${
              isFav
                ? 'bg-[#B4532E] text-white border-[#B4532E]'
                : 'bg-white text-[#292929] border-[#E9DFCE] hover:bg-[#F6EFE3]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
            {isFav ? 'Tersimpan' : 'Simpan Favorit'}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E9DFCE] text-sm font-medium text-[#292929] hover:bg-[#F6EFE3] transition-colors min-h-[42px]"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            Bagikan
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E9DFCE] text-sm font-medium text-[#292929] hover:bg-[#F6EFE3] transition-colors min-h-[42px]"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Cetak
          </button>
        </div>
      </div>

      {/* Hero Header Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-10">
        <div className="lg:col-span-7 min-w-0">
          <div className="w-full rounded-3xl overflow-hidden border border-[#E9DFCE] bg-[#F6EFE3] aspect-[4/3] lg:h-full">
            <RecipeMedia
              imageUrl={recipe.imageUrl}
              title={recipe.title}
              visualTheme={recipe.visualTheme}
              category={recipe.category}
            />
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0 bg-white border border-[#E9DFCE] rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#4F6647] mb-3">
              <span>{recipe.category}</span>
              <span aria-hidden="true">·</span>
              <span>{recipe.cuisineOrigin}</span>
            </div>

            <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#292929] leading-tight mb-4">
              {recipe.title}
            </h1>

            <p className="text-sm sm:text-base text-[#5C564E] leading-relaxed mb-6">
              {recipe.description}
            </p>
          </div>

          <div className="space-y-4">
            {/* Rating & Difficulty */}
            <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-[#F1E9DB] text-sm tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#292929]">
                <Star className="w-4 h-4 text-[#D9825B] fill-[#D9825B]" aria-hidden="true" />
                {recipe.rating.toFixed(1)} ({recipe.reviewCount} ulasan)
              </span>
              <span aria-hidden="true" className="text-[#CFC6B8]">
                ·
              </span>
              <span className="text-[#5C564E]">
                Kesulitan: <strong className="text-[#292929]">{recipe.difficulty}</strong>
              </span>
            </div>

            {/* Duration & Cost Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm tabular-nums">
              <div>
                <p className="text-xs text-[#5C564E]">Persiapan</p>
                <p className="font-semibold text-[#292929] mt-0.5">
                  {recipe.prepTimeMinutes} menit
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5C564E]">Memasak</p>
                <p className="font-semibold text-[#292929] mt-0.5">
                  {recipe.cookTimeMinutes} menit
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5C564E]">Total Durasi</p>
                <p className="font-semibold text-[#292929] mt-0.5 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#829879]" aria-hidden="true" />
                  {totalTime} menit
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F1E9DB] flex items-center justify-between tabular-nums">
              <div>
                <p className="text-xs text-[#5C564E]">Estimasi Biaya Bahan ({servings} porsi)</p>
                <p className="text-lg font-bold text-[#4F6647]" data-testid="estimated-cost">
                  {formatRupiah(scaledCost)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#5C564E]">Porsi Asli</p>
                <p className="text-sm font-semibold text-[#292929]">{recipe.servings} porsi</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Ingredients (Left) + Steps & Tips (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Daftar Bahan & Pengaturan Porsi */}
        <section className="lg:col-span-5 bg-white border border-[#E9DFCE] rounded-3xl p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F1E9DB] mb-5">
            <div>
              <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929]">
                Daftar Bahan
              </h2>
              <p className="text-xs text-[#5C564E] mt-0.5">
                Centang bahan yang sudah tersedia di dapur.
              </p>
            </div>

            {/* Serving Stepper */}
            <div className="flex items-center gap-2 bg-[#FFF9F0] border border-[#E9DFCE] rounded-xl p-1">
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                aria-label="Kurangi jumlah porsi"
                disabled={servings <= 1}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#292929] hover:bg-white disabled:opacity-40 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                className="px-2 text-sm font-bold text-[#292929] tabular-nums inline-flex items-center gap-1"
                data-testid="serving-count"
              >
                <Users className="w-3.5 h-3.5 text-[#829879]" aria-hidden="true" />
                {servings} porsi
              </span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.min(50, s + 1))}
                aria-label="Tambah jumlah porsi"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#292929] hover:bg-white transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <ul className="divide-y divide-[#F1E9DB]" data-testid="ingredient-list">
            {recipe.ingredients.map((ing) => {
              const checked = Boolean(checkedIngredients[ing.id]);
              const scaledAmt = scaleQuantity(ing.amount, recipe.servings, servings);

              return (
                <li key={ing.id} className="py-3">
                  <label className="flex items-start gap-3 cursor-pointer select-none min-h-[32px]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedIngredients((prev) => ({
                          ...prev,
                          [ing.id]: !prev[ing.id],
                        }))
                      }
                      className="mt-1 w-4 h-4 accent-[#4F6647] rounded shrink-0"
                    />
                    <span
                      className={`flex-1 text-sm leading-snug transition-colors ${
                        checked ? 'line-through text-[#9A9287]' : 'text-[#292929]'
                      }`}
                    >
                      {ing.name}
                    </span>
                    <span
                      className={`text-sm font-semibold tabular-nums text-right shrink-0 ${
                        checked ? 'text-[#9A9287]' : 'text-[#B4532E]'
                      }`}
                    >
                      {scaledAmt === 'Secukupnya'
                        ? 'Secukupnya'
                        : `${scaledAmt} ${ing.unit}`}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Langkah Memasak + Progress + Tips */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white border border-[#E9DFCE] rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F1E9DB] mb-6">
              <div>
                <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929]">
                  Langkah Memasak
                </h2>
                <p className="text-xs text-[#5C564E] mt-0.5 tabular-nums">
                  {completedStepsCount} dari {recipe.steps.length} langkah selesai (
                  {cookingProgressPct}%)
                </p>
              </div>
              <div className="w-full sm:w-44">
                <div
                  className="h-2.5 bg-[#F6EFE3] rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuenow={cookingProgressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Progress memasak"
                >
                  <div
                    className="h-full bg-[#4F6647] transition-all duration-300"
                    style={{ width: `${cookingProgressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <ol className="space-y-4">
              {recipe.steps.map((step) => {
                const done = Boolean(completedSteps[step.stepNumber]);
                return (
                  <li
                    key={step.stepNumber}
                    className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                      done
                        ? 'bg-[#F3F7F1] border-[#829879]/40'
                        : 'bg-[#FFF9F0] border-[#E9DFCE]'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        type="button"
                        onClick={() =>
                          setCompletedSteps((prev) => ({
                            ...prev,
                            [step.stepNumber]: !prev[step.stepNumber],
                          }))
                        }
                        aria-label={`Tandai langkah ${step.stepNumber} selesai`}
                        aria-pressed={done}
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 tabular-nums transition-colors ${
                          done
                            ? 'bg-[#4F6647] text-white'
                            : 'bg-white border border-[#E9DFCE] text-[#292929] hover:border-[#B4532E]'
                        }`}
                      >
                        {done ? <Check className="w-4 h-4" /> : step.stepNumber}
                      </button>

                      <div className="flex-1 min-w-0">
                        <h3
                          className={`font-semibold text-base mb-1 ${
                            done ? 'text-[#4F6647] line-through' : 'text-[#292929]'
                          }`}
                        >
                          {step.title}
                        </h3>
                        <p className="text-sm text-[#5C564E] leading-relaxed">
                          {step.instruction}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Tips & Informasi Penyajian */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <section className="bg-[#F6EFE3] border border-[#E9DFCE] rounded-2xl p-6">
              <h3 className="text-sm font-bold text-[#292929] inline-flex items-center gap-2 mb-2">
                <Lightbulb className="w-4 h-4 text-[#B4532E]" aria-hidden="true" />
                Tips Memasak
              </h3>
              <p className="text-sm text-[#5C564E] leading-relaxed">{recipe.cookingTips}</p>
            </section>

            <section className="bg-white border border-[#E9DFCE] rounded-2xl p-6">
              <h3 className="text-sm font-bold text-[#292929] inline-flex items-center gap-2 mb-2">
                <Utensils className="w-4 h-4 text-[#4F6647]" aria-hidden="true" />
                Saran Penyajian
              </h3>
              <p className="text-sm text-[#5C564E] leading-relaxed">
                {recipe.servingSuggestion}
              </p>
            </section>
          </div>
        </div>
      </div>

      {/* Rating & Ulasan Section */}
      <section className="mt-14 pt-12 border-t border-[#E9DFCE] no-print">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E9DFCE] rounded-3xl p-6 sm:p-7">
            <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929] mb-2">
              Bagikan Pengalaman Memasakmu
            </h2>
            <p className="text-sm text-[#5C564E] mb-5">
              Beri rating dan ulasan untuk membantu anggota Dapur Rasa lainnya.
            </p>

            {firebaseUser ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-[#5C564E] mb-2">
                    Rating Resep
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Beri ${star} bintang`}
                        className="p-1.5 rounded-lg hover:bg-[#FFF9F0] transition-colors"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= reviewRating
                              ? 'text-[#D9825B] fill-[#D9825B]'
                              : 'text-[#D6CEC2]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-xs font-semibold text-[#5C564E] mb-2"
                  >
                    Ulasan Anda
                  </label>
                  <textarea
                    id="review-comment"
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Bagaimana hasil masakanmu? Ceritakan penyesuaian atau tips pribadimu..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E]"
                  />
                </div>

                {reviewError && <p className="text-xs text-red-700">{reviewError}</p>}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-3 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] disabled:opacity-60 transition-colors min-h-[44px]"
                >
                  {submittingReview ? 'Mengirim Ulasan...' : 'Kirim Ulasan'}
                </button>
              </form>
            ) : (
              <div className="bg-[#FFF9F0] border border-[#E9DFCE] rounded-2xl p-5">
                <p className="text-sm text-[#5C564E] mb-4">
                  Silakan masuk dengan akun Google Anda untuk menulis ulasan dan memberikan
                  rating resep.
                </p>
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="px-5 py-2.5 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors min-h-[44px]"
                >
                  Masuk untuk Mengulas
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929] mb-4">
              Ulasan Komunitas ({recipeReviews.length})
            </h3>
            {recipeReviews.length === 0 ? (
              <div className="bg-white border border-[#E9DFCE] rounded-2xl p-6 text-sm text-[#5C564E]">
                Belum ada ulasan tertulis untuk resep ini. Jadilah yang pertama mencoba dan
                mengulasnya!
              </div>
            ) : (
              recipeReviews.map((rev) => {
                const canDelete =
                  isAdmin || (firebaseUser && rev.userId === firebaseUser.uid);
                return (
                  <div
                    key={rev.id}
                    className="bg-white border border-[#E9DFCE] rounded-2xl p-5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-semibold text-sm text-[#292929]">
                          {rev.userName}
                        </span>
                        <span aria-hidden="true" className="text-[#CFC6B8]">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B4532E] tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          {rev.rating}.0
                        </span>
                        <span aria-hidden="true" className="text-[#CFC6B8]">
                          ·
                        </span>
                        <span className="text-xs text-[#8A8277]">
                          {new Date(rev.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-[#5C564E] leading-relaxed">{rev.comment}</p>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteReview(rev.id)}
                        aria-label={`Hapus ulasan dari ${rev.userName}`}
                        className="p-2 text-[#8A8277] hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Rekomendasi Resep Serupa */}
      {similarRecipes.length > 0 && (
        <section className="mt-14 pt-12 border-t border-[#E9DFCE] no-print">
          <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929] mb-6">
            Rekomendasi Resep Serupa
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarRecipes.map((rec) => (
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
    </article>
  );
}
