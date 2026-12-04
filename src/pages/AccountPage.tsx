import { useEffect, useMemo, useState } from 'react';
import { History, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';
import type { CookingLevel } from '../types/recipe';
import { RecipeCard } from '../components/RecipeCard';
import type { AppRoute } from '../components/Navbar';

interface AccountPageProps {
  onOpenRecipe: (recipeId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenAuthModal: () => void;
}

export function AccountPage({
  onOpenRecipe,
  onNavigate,
  onOpenAuthModal,
}: AccountPageProps) {
  const {
    firebaseUser,
    userProfile,
    isAdmin,
    recipes,
    favorites,
    historyIds,
    toggleFavorite,
    updateProfile,
    logout,
  } = useDapurRasa();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [cookingLevel, setCookingLevel] = useState<CookingLevel>('Rumahan');
  const [favoriteCuisine, setFavoriteCuisine] = useState('Masakan Nusantara');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName);
      setBio(userProfile.bio || '');
      setCookingLevel(userProfile.cookingLevel || 'Rumahan');
      setFavoriteCuisine(userProfile.favoriteCuisine || 'Masakan Nusantara');
    }
  }, [userProfile]);

  const historyRecipes = useMemo(
    () =>
      historyIds
        .map((id) => recipes.find((r) => r.id === id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
        .slice(0, 4),
    [historyIds, recipes]
  );

  if (!firebaseUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E9DFCE] rounded-3xl p-8 sm:p-10">
          <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929] mb-3">
            Masuk ke Profil Dapur Rasa
          </h1>
          <p className="text-sm text-[#5C564E] mb-6 leading-relaxed">
            Masuk dengan akun Google Anda untuk mengatur profil pribadi, sinkronisasi resep
            favorit, dan melihat riwayat masakan yang pernah dibuka.
          </p>
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="px-6 py-3 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors min-h-[44px]"
          >
            Masuk / Daftar dengan Google
          </button>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({ displayName, bio, cookingLevel, favoriteCuisine });
    setSaving(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
      {/* Profile Header */}
      <div className="bg-white border border-[#E9DFCE] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {userProfile?.photoURL ? (
            <img
              src={userProfile.photoURL}
              alt={userProfile.displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-[#E9DFCE]"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#F6EFE3] border border-[#E9DFCE] flex items-center justify-center text-xl font-bold text-[#B4532E]">
              {(userProfile?.displayName || 'D')[0]}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#292929]">
                {userProfile?.displayName || firebaseUser.displayName}
              </h1>
              {isAdmin && (
                <span className="text-xs font-semibold text-[#4F6647] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Administrator
                </span>
              )}
            </div>
            <p className="text-sm text-[#5C564E]">{firebaseUser.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F6647] text-white text-sm font-semibold hover:bg-[#3F5338] transition-colors min-h-[42px]"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Buka Dashboard Admin
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E9DFCE] bg-[#FFF9F0] text-sm font-medium text-[#292929] hover:bg-[#F6EFE3] transition-colors min-h-[42px]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-5 bg-white border border-[#E9DFCE] rounded-3xl p-6 sm:p-7">
          <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929] mb-1">
            Edit Profil Dapur
          </h2>
          <p className="text-xs text-[#5C564E] mb-5">
            Hanya Anda yang dapat memperbarui informasi pribadi ini.
          </p>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-[#5C564E] mb-1.5"
              >
                Nama Tampilan
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E] min-h-[42px]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-level"
                className="block text-xs font-semibold text-[#5C564E] mb-1.5"
              >
                Tingkat Pengalaman Memasak
              </label>
              <select
                id="profile-level"
                value={cookingLevel}
                onChange={(e) => setCookingLevel(e.target.value as CookingLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E] min-h-[42px]"
              >
                <option value="Pemula">Pemula (Baru Belajar)</option>
                <option value="Rumahan">Koki Rumahan</option>
                <option value="Mahir">Mahir / Pecinta Kuliner</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-cuisine"
                className="block text-xs font-semibold text-[#5C564E] mb-1.5"
              >
                Masakan Favorit
              </label>
              <input
                id="profile-cuisine"
                type="text"
                value={favoriteCuisine}
                onChange={(e) => setFavoriteCuisine(e.target.value)}
                placeholder="Contoh: Masakan Padang, Jepang"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E] min-h-[42px]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-bio"
                className="block text-xs font-semibold text-[#5C564E] mb-1.5"
              >
                Bio Singkat
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ceritakan menu andalanmu di rumah..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] focus:outline-none focus:border-[#B4532E]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </form>
        </section>

        {/* Riwayat Resep */}
        <section className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#292929] inline-flex items-center gap-2">
              <History className="w-5 h-5 text-[#829879]" aria-hidden="true" />
              Riwayat Resep Terakhir Dilihat
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('favorites')}
              className="text-sm font-semibold text-[#B4532E] hover:underline"
            >
              Lihat Favorit ({favorites.length})
            </button>
          </div>

          {historyRecipes.length === 0 ? (
            <div className="bg-white border border-[#E9DFCE] rounded-2xl p-8 text-sm text-[#5C564E]">
              Anda belum membuka resep apa pun hari ini. Mulai jelajahi katalog kami untuk
              melihat riwayat masakan di sini.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {historyRecipes.map((rec) => (
                <RecipeCard
                  key={rec.id}
                  recipe={rec}
                  isFavorite={favorites.includes(rec.id)}
                  onToggleFavorite={toggleFavorite}
                  onOpenRecipe={onOpenRecipe}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
