import { useState } from 'react';
import { DapurRasaProvider } from './context/DapurRasaContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar, type AppRoute } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { AuthModal } from './components/AuthModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { PantryMatcherPage } from './pages/PantryMatcherPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function DapurRasaAppShell() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [activeRecipeId, setActiveRecipeId] = useState<string>('nasi-goreng-kampung');
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreCategory, setExploreCategory] = useState('Semua');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const navigateTo = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo(0, 0);
  };

  const handleOpenRecipe = (recipeId: string) => {
    setActiveRecipeId(recipeId);
    setRoute('detail');
    window.scrollTo(0, 0);
  };

  const handleSearchRecipes = (query: string) => {
    setExploreQuery(query);
    setExploreCategory('Semua');
    setRoute('explore');
    window.scrollTo(0, 0);
  };

  const handleSelectCategory = (categoryName: string) => {
    setExploreCategory(categoryName);
    setExploreQuery('');
    setRoute('explore');
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F0] text-[#292929]">
      <Navbar
        currentRoute={route}
        onNavigate={navigateTo}
        onSearchSubmit={handleSearchRecipes}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={navigateTo}
            onSearchRecipes={handleSearchRecipes}
            onSelectCategory={handleSelectCategory}
            onOpenRecipe={handleOpenRecipe}
          />
        )}
        {route === 'explore' && (
          <ExplorePage
            initialSearchQuery={exploreQuery}
            initialCategory={exploreCategory}
            onOpenRecipe={handleOpenRecipe}
          />
        )}
        {route === 'detail' && (
          <RecipeDetailPage
            recipeId={activeRecipeId}
            onBack={() => navigateTo('explore')}
            onOpenRecipe={handleOpenRecipe}
            onOpenAuthModal={() => setAuthModalOpen(true)}
          />
        )}
        {route === 'categories' && (
          <CategoriesPage
            onOpenRecipe={handleOpenRecipe}
            onExploreCategory={handleSelectCategory}
          />
        )}
        {route === 'pantry' && <PantryMatcherPage onOpenRecipe={handleOpenRecipe} />}
        {route === 'favorites' && (
          <FavoritesPage
            onOpenRecipe={handleOpenRecipe}
            onExplore={() => navigateTo('explore')}
          />
        )}
        {route === 'about' && <AboutPage onNavigate={navigateTo} />}
        {route === 'account' && (
          <AccountPage
            onOpenRecipe={handleOpenRecipe}
            onNavigate={navigateTo}
            onOpenAuthModal={() => setAuthModalOpen(true)}
          />
        )}
        {route === 'admin' && (
          <AdminDashboardPage
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onBackHome={() => navigateTo('home')}
          />
        )}
      </main>

      <Footer onNavigate={navigateTo} onSelectCategory={handleSelectCategory} />
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DapurRasaProvider>
        <DapurRasaAppShell />
      </DapurRasaProvider>
    </ErrorBoundary>
  );
}
