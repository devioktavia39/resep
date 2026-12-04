import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import { SEED_CATEGORIES } from '../data/seedCategories';
import { SEED_RECIPES } from '../data/seedRecipes';
import type { Category, CookingLevel, Recipe, Review, UserProfile } from '../types/recipe';
import { sanitizePlainText, slugifyTitle } from '../utils/recipeLogic';

const GUEST_FAV_KEY = 'dapur_rasa_guest_favorites_v1';
const GUEST_HISTORY_KEY = 'dapur_rasa_guest_history_v1';

const STARTER_REVIEWS: Review[] = [
  {
    id: 'rev-seed-1',
    recipeId: 'nasi-goreng-kampung',
    userId: 'seed-user-1',
    userName: 'Sari Wulandari',
    rating: 5,
    comment: 'Bumbu terasinya pas banget, hasilnya wangi seperti nasi goreng kampung favorit keluarga.',
    createdAt: '2026-02-20T10:00:00Z',
    updatedAt: '2026-02-20T10:00:00Z',
  },
  {
    id: 'rev-seed-2',
    recipeId: 'rendang-daging-minang',
    userId: 'seed-user-2',
    userName: 'Budi Santoso',
    rating: 5,
    comment: 'Tips pakai api kecil waktu kalio sangat membantu, dagingnya empuk dan dedak rendangnya gurih.',
    createdAt: '2026-02-22T14:30:00Z',
    updatedAt: '2026-02-22T14:30:00Z',
  },
  {
    id: 'rev-seed-3',
    recipeId: 'soto-ayam-lamongan',
    userId: 'seed-user-3',
    userName: 'Nadia Putri',
    rating: 5,
    comment: 'Bubuk koyanya gampang dibuat dan bikin kuah soto makin gurih, anak-anak sampai nambah!',
    createdAt: '2026-02-25T09:15:00Z',
    updatedAt: '2026-02-25T09:15:00Z',
  },
  {
    id: 'rev-seed-4',
    recipeId: 'chicken-katsu-renyah',
    userId: 'seed-user-4',
    userName: 'Raka Pratama',
    rating: 5,
    comment: 'Pakai fitur pengatur porsi langsung jadi pas takaran tepungnya untuk bekal kantor berempat.',
    createdAt: '2026-03-01T12:00:00Z',
    updatedAt: '2026-03-01T12:00:00Z',
  },
];

function timestampToIso(val: unknown, fallback: string): string {
  if (!val) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    return (val as Timestamp).toDate().toISOString();
  }
  return fallback;
}

function readLocalArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export interface ToastNotice {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface DapurRasaContextValue {
  recipes: Recipe[];
  categories: Category[];
  reviews: Review[];
  favorites: string[];
  historyIds: string[];
  firebaseUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  loadingData: boolean;
  firestoreSeeded: boolean;
  toasts: ToastNotice[];
  showToast: (message: string, type?: ToastNotice['type']) => void;
  dismissToast: (id: string) => void;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: {
    displayName: string;
    bio: string;
    cookingLevel: CookingLevel;
    favoriteCuisine: string;
  }) => Promise<boolean>;
  toggleFavorite: (recipeId: string) => Promise<void>;
  recordHistory: (recipeId: string) => Promise<void>;
  addReview: (recipeId: string, rating: number, comment: string) => Promise<boolean>;
  deleteReview: (reviewId: string) => Promise<boolean>;
  subscribeNewsletter: (email: string) => Promise<boolean>;
  // Admin actions
  seedCatalogToFirestore: () => Promise<boolean>;
  saveRecipe: (recipe: Omit<Recipe, 'createdAt' | 'updatedAt'> & { createdAt?: string }, isNew: boolean) => Promise<boolean>;
  deleteRecipe: (recipeId: string) => Promise<boolean>;
  saveCategory: (category: Omit<Category, 'updatedAt'>, isNew: boolean) => Promise<boolean>;
  deleteCategory: (categoryId: string) => Promise<boolean>;
  fetchAllUsersForAdmin: () => Promise<UserProfile[]>;
  setUserAdminStatus: (targetUid: string, makeAdmin: boolean) => Promise<boolean>;
  fetchNewsletterCountForAdmin: () => Promise<number>;
}

const DapurRasaContext = createContext<DapurRasaContextValue | null>(null);

export function DapurRasaProvider({ children }: { children: React.ReactNode }) {
  const [firestoreRecipes, setFirestoreRecipes] = useState<Recipe[]>([]);
  const [firestoreCategories, setFirestoreCategories] = useState<Category[]>([]);
  const [firestoreReviews, setFirestoreReviews] = useState<Review[]>([]);
  const [firestoreSeeded, setFirestoreSeeded] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const [favorites, setFavorites] = useState<string[]>(() => readLocalArray(GUEST_FAV_KEY));
  const [historyIds, setHistoryIds] = useState<string[]>(() => readLocalArray(GUEST_HISTORY_KEY));
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const showToast = (message: string, type: ToastNotice['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Subscribe to public recipes, categories, and reviews
  useEffect(() => {
    let recipesLoaded = false;
    let catsLoaded = false;

    const unsubRecipes = onSnapshot(
      collection(db, 'recipes'),
      (snap) => {
        const docs: Recipe[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            ...(data as Recipe),
            id: d.id,
            subCategories: Array.isArray(data.subCategories) ? data.subCategories : [],
            ingredients: Array.isArray(data.ingredients) ? data.ingredients : [],
            steps: Array.isArray(data.steps) ? data.steps : [],
            createdAt: timestampToIso(data.createdAt, '2026-03-01T08:00:00Z'),
            updatedAt: timestampToIso(data.updatedAt, '2026-03-01T08:00:00Z'),
          };
        });
        setFirestoreRecipes(docs);
        setFirestoreSeeded(docs.length > 0);
        recipesLoaded = true;
        if (catsLoaded) setLoadingData(false);
      },
      (err) => {
        console.warn('Recipes listener fallback to local catalog:', err.message);
        recipesLoaded = true;
        setLoadingData(false);
      }
    );

    const unsubCats = onSnapshot(
      collection(db, 'categories'),
      (snap) => {
        const docs: Category[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            ...(data as Category),
            id: d.id,
            visualTheme: data.visualTheme || 'wok',
            updatedAt: timestampToIso(data.updatedAt, '2026-03-01T08:00:00Z'),
          };
        });
        setFirestoreCategories(docs);
        catsLoaded = true;
        if (recipesLoaded) setLoadingData(false);
      },
      (err) => {
        console.warn('Categories listener fallback to local catalog:', err.message);
        catsLoaded = true;
        setLoadingData(false);
      }
    );

    const unsubReviews = onSnapshot(
      query(collection(db, 'reviews'), orderBy('createdAt', 'desc')),
      (snap) => {
        const docs: Review[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            recipeId: String(data.recipeId || ''),
            userId: String(data.userId || ''),
            userName: String(data.userName || 'Pengguna Dapur Rasa'),
            rating: Number(data.rating || 5),
            comment: String(data.comment || ''),
            createdAt: timestampToIso(data.createdAt, new Date().toISOString()),
            updatedAt: timestampToIso(data.updatedAt, new Date().toISOString()),
          };
        });
        setFirestoreReviews(docs);
      },
      (err) => {
        console.warn('Reviews listener warning:', err.message);
      }
    );

    return () => {
      unsubRecipes();
      unsubCats();
      unsubReviews();
    };
  }, []);

  // Auth listener & user profile/favorites/history sync
  useEffect(() => {
    let unsubFavs: (() => void) | null = null;
    let unsubHistory: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubFavs) unsubFavs();
      if (unsubHistory) unsubHistory();
      unsubFavs = null;
      unsubHistory = null;

      setFirebaseUser(user);

      if (!user) {
        setUserProfile(null);
        setHasAdminDoc(false);
        setFavorites(readLocalArray(GUEST_FAV_KEY));
        setHistoryIds(readLocalArray(GUEST_HISTORY_KEY));
        setAuthReady(true);
        return;
      }

      try {
        // Check admin collection
        const adminSnap = await getDoc(doc(db, 'admins', user.uid)).catch(() => null);
        const isAdminByDoc = Boolean(adminSnap?.exists());
        setHasAdminDoc(isAdminByDoc);

        const isBootstrapAdmin =
          Boolean(user.emailVerified) &&
          user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

        // Ensure user profile exists in Firestore
        const userRef = doc(db, 'users', user.uid);
        const profileSnap = await getDoc(userRef);

        if (!profileSnap.exists()) {
          const nowIso = new Date().toISOString();
          const newProfile = {
            uid: user.uid,
            displayName: sanitizePlainText(user.displayName || 'Koki Rumahan', 80),
            email: user.email || 'pengguna@dapurrasa.id',
            photoURL: (user.photoURL || '').slice(0, 500),
            bio: 'Pecinta masakan rumahan Nusantara dan internasional.',
            cookingLevel: 'Rumahan' as CookingLevel,
            favoriteCuisine: 'Masakan Nusantara',
            role: 'user' as const,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setUserProfile({
            ...newProfile,
            role: isBootstrapAdmin || isAdminByDoc ? 'admin' : 'user',
            createdAt: nowIso,
            updatedAt: nowIso,
          });
        } else {
          const d = profileSnap.data();
          setUserProfile({
            uid: user.uid,
            displayName: String(d.displayName || user.displayName || 'Koki Rumahan'),
            email: String(d.email || user.email || ''),
            photoURL: d.photoURL ? String(d.photoURL) : user.photoURL || undefined,
            bio: d.bio ? String(d.bio) : '',
            cookingLevel: (d.cookingLevel as CookingLevel) || 'Rumahan',
            favoriteCuisine: d.favoriteCuisine ? String(d.favoriteCuisine) : 'Masakan Nusantara',
            role: isBootstrapAdmin || isAdminByDoc || d.role === 'admin' ? 'admin' : 'user',
            createdAt: timestampToIso(d.createdAt, new Date().toISOString()),
            updatedAt: timestampToIso(d.updatedAt, new Date().toISOString()),
          });
        }

        // Sync any guest favorites into Firestore on login
        const guestFavs = readLocalArray(GUEST_FAV_KEY);
        if (guestFavs.length > 0 && user.emailVerified) {
          for (const recId of guestFavs.slice(0, 20)) {
            if (/^[a-zA-Z0-9_\-]+$/.test(recId)) {
              await setDoc(
                doc(db, 'users', user.uid, 'favorites', recId),
                { recipeId: recId, userId: user.uid, savedAt: serverTimestamp() },
                { merge: true }
              ).catch(() => {});
            }
          }
          localStorage.removeItem(GUEST_FAV_KEY);
        }

        // Listen to user's favorites & history
        unsubFavs = onSnapshot(
          collection(db, 'users', user.uid, 'favorites'),
          (snap) => {
            setFavorites(snap.docs.map((d) => d.id));
          },
          (err) => handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/favorites`)
        );

        unsubHistory = onSnapshot(
          query(collection(db, 'users', user.uid, 'history'), orderBy('viewedAt', 'desc')),
          (snap) => {
            setHistoryIds(snap.docs.map((d) => d.id));
          },
          (err) => handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/history`)
        );
      } catch (err) {
        console.error('Auth profile sync error:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return () => {
      unsubAuth();
      if (unsubFavs) unsubFavs();
      if (unsubHistory) unsubHistory();
    };
  }, []);

  const isAdmin = useMemo(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) return false;
    return (
      hasAdminDoc ||
      firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
    );
  }, [firebaseUser, hasAdminDoc]);

  const categories = useMemo(() => {
    if (firestoreCategories.length > 0) {
      return firestoreCategories;
    }
    return SEED_CATEGORIES;
  }, [firestoreCategories]);

  const reviews = useMemo(() => {
    const map = new Map<string, Review>();
    for (const r of STARTER_REVIEWS) {
      map.set(r.id, r);
    }
    for (const r of firestoreReviews) {
      map.set(r.id, r);
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [firestoreReviews]);

  // Merge Firestore recipes with live review aggregations
  const recipes = useMemo(() => {
    const base = firestoreRecipes.length > 0 ? firestoreRecipes : SEED_RECIPES;
    const reviewStats = new Map<string, { sum: number; count: number }>();

    for (const rev of firestoreReviews) {
      const current = reviewStats.get(rev.recipeId) || { sum: 0, count: 0 };
      current.sum += rev.rating;
      current.count += 1;
      reviewStats.set(rev.recipeId, current);
    }

    return base.map((recipe) => {
      const added = reviewStats.get(recipe.id);
      if (!added) return recipe;
      const totalCount = recipe.reviewCount + added.count;
      const weightedSum = recipe.rating * recipe.reviewCount + added.sum;
      const newAvg = totalCount > 0 ? Number((weightedSum / totalCount).toFixed(1)) : recipe.rating;
      return {
        ...recipe,
        rating: Math.min(5, newAvg),
        reviewCount: totalCount,
      };
    });
  }, [firestoreRecipes, firestoreReviews]);

  const loginWithGoogle = async () => {
    try {
      await signInWithGoogle();
      showToast('Berhasil masuk ke akun Dapur Rasa!', 'success');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Proses masuk dibatalkan atau terhalang pop-up browser.', 'error');
      }
      return false;
    }
  };

  const logout = async () => {
    await signOutUser();
    showToast('Anda telah keluar dari akun.', 'info');
  };

  const updateProfile = async (updates: {
    displayName: string;
    bio: string;
    cookingLevel: CookingLevel;
    favoriteCuisine: string;
  }) => {
    if (!firebaseUser) {
      showToast('Silakan masuk terlebih dahulu untuk memperbarui profil.', 'error');
      return false;
    }
    const cleanName = sanitizePlainText(updates.displayName, 80);
    if (!cleanName) {
      showToast('Nama tampilan tidak boleh kosong.', 'error');
      return false;
    }
    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        displayName: cleanName,
        bio: sanitizePlainText(updates.bio, 300),
        cookingLevel: updates.cookingLevel,
        favoriteCuisine: sanitizePlainText(updates.favoriteCuisine, 60),
        updatedAt: serverTimestamp(),
      });
      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: cleanName,
              bio: sanitizePlainText(updates.bio, 300),
              cookingLevel: updates.cookingLevel,
              favoriteCuisine: sanitizePlainText(updates.favoriteCuisine, 60),
              updatedAt: new Date().toISOString(),
            }
          : prev
      );
      showToast('Profil dapur Anda berhasil diperbarui.', 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const toggleFavorite = async (recipeId: string) => {
    const isAlreadyFav = favorites.includes(recipeId);
    if (!firebaseUser) {
      const next = isAlreadyFav
        ? favorites.filter((id) => id !== recipeId)
        : [recipeId, ...favorites];
      setFavorites(next);
      localStorage.setItem(GUEST_FAV_KEY, JSON.stringify(next));
      showToast(
        isAlreadyFav ? 'Resep dihapus dari favorit.' : 'Resep disimpan ke favorit!',
        isAlreadyFav ? 'info' : 'success'
      );
      return;
    }

    const path = `users/${firebaseUser.uid}/favorites/${recipeId}`;
    try {
      if (isAlreadyFav) {
        await deleteDoc(doc(db, 'users', firebaseUser.uid, 'favorites', recipeId));
        showToast('Resep dihapus dari favorit.', 'info');
      } else {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'favorites', recipeId), {
          recipeId,
          userId: firebaseUser.uid,
          savedAt: serverTimestamp(),
        });
        showToast('Resep disimpan ke favorit akun Anda!', 'success');
      }
    } catch (err) {
      handleFirestoreError(err, isAlreadyFav ? OperationType.DELETE : OperationType.CREATE, path);
    }
  };

  const recordHistory = async (recipeId: string) => {
    if (!firebaseUser) {
      const next = [recipeId, ...historyIds.filter((id) => id !== recipeId)].slice(0, 15);
      setHistoryIds(next);
      localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(next));
      return;
    }
    const path = `users/${firebaseUser.uid}/history/${recipeId}`;
    try {
      await setDoc(doc(db, 'users', firebaseUser.uid, 'history', recipeId), {
        recipeId,
        userId: firebaseUser.uid,
        viewedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('History log skipped:', err);
    }
  };

  const addReview = async (recipeId: string, rating: number, comment: string) => {
    if (!firebaseUser) {
      showToast('Masuk dengan Google terlebih dahulu untuk mengirim ulasan.', 'info');
      return false;
    }
    const cleanComment = sanitizePlainText(comment, 600);
    const reviewId = `rev-${firebaseUser.uid.slice(0, 8)}-${Date.now()}`;
    const path = `reviews/${reviewId}`;
    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        id: reviewId,
        recipeId,
        userId: firebaseUser.uid,
        userName: sanitizePlainText(
          userProfile?.displayName || firebaseUser.displayName || 'Koki Dapur Rasa',
          80
        ),
        rating: Math.max(1, Math.min(5, Math.round(rating))),
        comment: cleanComment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Terima kasih! Ulasan Anda telah dipublikasikan.', 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const deleteReview = async (reviewId: string) => {
    if (!firebaseUser) return false;
    const path = `reviews/${reviewId}`;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      showToast('Ulasan berhasil dihapus.', 'info');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const subscribeNewsletter = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      showToast('Masukkan alamat email yang valid.', 'error');
      return false;
    }
    const subId = cleanEmail.replace(/[^a-z0-9]/g, '_').slice(0, 80);
    const path = `newsletterSubscribers/${subId}`;
    try {
      await setDoc(doc(db, 'newsletterSubscribers', subId), {
        email: cleanEmail,
        subscribedAt: serverTimestamp(),
      });
      showToast('Berhasil berlangganan inspirasi resep mingguan!', 'success');
      return true;
    } catch (err) {
      console.error(err);
      showToast('Email Anda sudah terdaftar di buletin Dapur Rasa.', 'info');
      return true;
    }
  };

  // =========================================================
  // Admin Operations
  // =========================================================
  const seedCatalogToFirestore = async () => {
    if (!isAdmin) return false;
    try {
      const batch = writeBatch(db);
      for (const cat of SEED_CATEGORIES) {
        const ref = doc(db, 'categories', cat.id);
        batch.set(ref, {
          id: cat.id,
          name: cat.name,
          group: cat.group,
          description: cat.description,
          ...(cat.imageUrl ? { imageUrl: cat.imageUrl } : {}),
          updatedAt: serverTimestamp(),
        });
      }
      for (const rec of SEED_RECIPES) {
        const ref = doc(db, 'recipes', rec.id);
        batch.set(ref, {
          id: rec.id,
          title: rec.title,
          slug: rec.slug,
          description: rec.description,
          category: rec.category,
          subCategories: rec.subCategories,
          cuisineOrigin: rec.cuisineOrigin,
          mainIngredient: rec.mainIngredient,
          ...(rec.imageUrl ? { imageUrl: rec.imageUrl } : {}),
          visualTheme: rec.visualTheme,
          prepTimeMinutes: rec.prepTimeMinutes,
          cookTimeMinutes: rec.cookTimeMinutes,
          servings: rec.servings,
          difficulty: rec.difficulty,
          estimatedCostIdr: rec.estimatedCostIdr,
          servingSuggestion: rec.servingSuggestion,
          cookingTips: rec.cookingTips,
          ingredients: rec.ingredients,
          steps: rec.steps,
          rating: rec.rating,
          reviewCount: rec.reviewCount,
          views: rec.views,
          favoritesCount: rec.favoritesCount,
          isFeatured: rec.isFeatured,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast('Seluruh 52 resep & 18 kategori berhasil disinkronkan ke Cloud Firestore!', 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'recipes/batch');
    }
  };

  const saveRecipe = async (
    recipeData: Omit<Recipe, 'createdAt' | 'updatedAt'> & { createdAt?: string },
    isNew: boolean
  ) => {
    if (!isAdmin) return false;
    const cleanId = isNew
      ? `${slugifyTitle(recipeData.title)}-${Date.now().toString(36)}`
      : recipeData.id;
    const path = `recipes/${cleanId}`;
    try {
      const payload = {
        id: cleanId,
        title: sanitizePlainText(recipeData.title, 120),
        slug: slugifyTitle(recipeData.title),
        description: sanitizePlainText(recipeData.description, 600),
        category: sanitizePlainText(recipeData.category, 60),
        subCategories: recipeData.subCategories.slice(0, 8),
        cuisineOrigin: recipeData.cuisineOrigin,
        mainIngredient: sanitizePlainText(recipeData.mainIngredient, 60),
        ...(recipeData.imageUrl ? { imageUrl: recipeData.imageUrl.slice(0, 150000) } : {}),
        visualTheme: recipeData.visualTheme || 'wok',
        prepTimeMinutes: Math.max(0, Number(recipeData.prepTimeMinutes) || 0),
        cookTimeMinutes: Math.max(0, Number(recipeData.cookTimeMinutes) || 0),
        servings: Math.max(1, Number(recipeData.servings) || 1),
        difficulty: recipeData.difficulty,
        estimatedCostIdr: Math.max(0, Number(recipeData.estimatedCostIdr) || 0),
        servingSuggestion: sanitizePlainText(recipeData.servingSuggestion || '', 240),
        cookingTips: sanitizePlainText(recipeData.cookingTips || '', 500),
        ingredients: recipeData.ingredients.slice(0, 60),
        steps: recipeData.steps.slice(0, 40),
        rating: Number(recipeData.rating) || 4.8,
        reviewCount: Number(recipeData.reviewCount) || 0,
        views: Number(recipeData.views) || 1,
        favoritesCount: Number(recipeData.favoritesCount) || 0,
        isFeatured: Boolean(recipeData.isFeatured),
        updatedAt: serverTimestamp(),
      };

      const existingSnap = await getDoc(doc(db, 'recipes', cleanId));
      if (isNew || !existingSnap.exists()) {
        await setDoc(doc(db, 'recipes', cleanId), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, 'recipes', cleanId), {
          ...payload,
          createdAt: existingSnap.data().createdAt || serverTimestamp(),
        });
      }

      // If Firestore wasn't seeded yet, update local state too? No, Firestore listener automatically loads it; if unseeded, let's ensure firestoreRecipes merges smoothly!
      showToast(isNew ? 'Resep baru berhasil ditambahkan!' : 'Perubahan resep disimpan.', 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
    }
  };

  const deleteRecipe = async (recipeId: string) => {
    if (!isAdmin) return false;
    const path = `recipes/${recipeId}`;
    try {
      await deleteDoc(doc(db, 'recipes', recipeId));
      showToast('Resep berhasil dihapus dari katalog.', 'info');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const saveCategory = async (category: Omit<Category, 'updatedAt'>, isNew: boolean) => {
    if (!isAdmin) return false;
    const cleanId = isNew ? slugifyTitle(category.name) : category.id;
    const path = `categories/${cleanId}`;
    try {
      await setDoc(doc(db, 'categories', cleanId), {
        id: cleanId,
        name: sanitizePlainText(category.name, 60),
        group: category.group,
        description: sanitizePlainText(category.description, 240),
        ...(category.imageUrl ? { imageUrl: category.imageUrl.slice(0, 500) } : {}),
        updatedAt: serverTimestamp(),
      });
      showToast(isNew ? 'Kategori baru ditambahkan.' : 'Kategori diperbarui.', 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteCategory = async (categoryId: string) => {
    if (!isAdmin) return false;
    const path = `categories/${categoryId}`;
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
      showToast('Kategori berhasil dihapus.', 'info');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const fetchAllUsersForAdmin = async (): Promise<UserProfile[]> => {
    if (!isAdmin) return [];
    const path = 'users';
    try {
      const snap = await getDocs(collection(db, 'users'));
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          displayName: String(data.displayName || 'Pengguna'),
          email: String(data.email || ''),
          photoURL: data.photoURL ? String(data.photoURL) : undefined,
          bio: data.bio ? String(data.bio) : '',
          cookingLevel: (data.cookingLevel as CookingLevel) || 'Rumahan',
          favoriteCuisine: data.favoriteCuisine ? String(data.favoriteCuisine) : '',
          role: data.role === 'admin' ? 'admin' : 'user',
          createdAt: timestampToIso(data.createdAt, ''),
          updatedAt: timestampToIso(data.updatedAt, ''),
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  };

  const setUserAdminStatus = async (targetUid: string, makeAdmin: boolean) => {
    if (!isAdmin) return false;
    try {
      if (makeAdmin) {
        await setDoc(doc(db, 'admins', targetUid), {
          uid: targetUid,
          grantedAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(doc(db, 'admins', targetUid));
      }
      await updateDoc(doc(db, 'users', targetUid), {
        role: makeAdmin ? 'admin' : 'user',
        updatedAt: serverTimestamp(),
      });
      showToast(
        makeAdmin ? 'Pengguna diberi akses Administrator.' : 'Akses Administrator dicabut.',
        'info'
      );
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  const fetchNewsletterCountForAdmin = async (): Promise<number> => {
    if (!isAdmin) return 0;
    try {
      const snap = await getDocs(collection(db, 'newsletterSubscribers'));
      return snap.size;
    } catch {
      return 0;
    }
  };

  const value: DapurRasaContextValue = {
    recipes,
    categories,
    reviews,
    favorites,
    historyIds,
    firebaseUser,
    userProfile,
    isAdmin,
    authReady,
    loadingData,
    firestoreSeeded,
    toasts,
    showToast,
    dismissToast,
    loginWithGoogle,
    logout,
    updateProfile,
    toggleFavorite,
    recordHistory,
    addReview,
    deleteReview,
    subscribeNewsletter,
    seedCatalogToFirestore,
    saveRecipe,
    deleteRecipe,
    saveCategory,
    deleteCategory,
    fetchAllUsersForAdmin,
    setUserAdminStatus,
    fetchNewsletterCountForAdmin,
  };

  return <DapurRasaContext.Provider value={value}>{children}</DapurRasaContext.Provider>;
}

export function useDapurRasa() {
  const ctx = useContext(DapurRasaContext);
  if (!ctx) throw new Error('useDapurRasa must be used inside DapurRasaProvider');
  return ctx;
}
