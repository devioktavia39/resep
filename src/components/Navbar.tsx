import { useState } from 'react';
import { Menu, Search, User, X, ShieldCheck } from 'lucide-react';
import { useDapurRasa } from '../context/DapurRasaContext';

export type AppRoute =
  | 'home'
  | 'explore'
  | 'detail'
  | 'categories'
  | 'pantry'
  | 'favorites'
  | 'about'
  | 'account'
  | 'admin';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onSearchSubmit: (query: string) => void;
  onOpenAuthModal: () => void;
}

const NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: 'home', label: 'Beranda' },
  { route: 'explore', label: 'Jelajahi' },
  { route: 'categories', label: 'Kategori' },
  { route: 'pantry', label: 'Isi Kulkas' },
  { route: 'favorites', label: 'Favorit' },
  { route: 'about', label: 'Tentang' },
];

export function Navbar({
  currentRoute,
  onNavigate,
  onSearchSubmit,
  onOpenAuthModal,
}: NavbarProps) {
  const { firebaseUser, userProfile, isAdmin, favorites } = useDapurRasa();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const handleLinkClick = (route: AppRoute) => {
    setMobileMenuOpen(false);
    setSearchBarOpen(false);
    onNavigate(route);
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(quickQuery.trim());
    setSearchBarOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9F0]/95 backdrop-blur-sm border-b border-[#E9DFCE] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="font-['Playfair_Display'] text-xl sm:text-2xl font-bold tracking-tight text-[#292929] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B4532E] rounded"
        >
          Dapur Rasa
        </button>

        {/* Zone 2: Single-line Desktop Navigation Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5C564E]"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-[#B4532E] ${
                  active
                    ? 'text-[#292929] font-semibold border-[#B4532E]'
                    : 'border-transparent hover:text-[#292929] hover:border-[#D9825B]/50'
                }`}
              >
                {item.label}
                {item.route === 'favorites' && favorites.length > 0 ? (
                  <>
                    {' '}
                    <span className="ml-1 text-xs text-[#B4532E] tabular-nums">
                      ({favorites.length})
                    </span>
                  </>
                ) : null}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              aria-current={currentRoute === 'admin' ? 'page' : undefined}
              className={`py-1 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-[#B4532E] ${
                currentRoute === 'admin'
                  ? 'text-[#4F6647] font-semibold border-[#4F6647]'
                  : 'text-[#4F6647] border-transparent hover:border-[#829879]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Admin
            </button>
          )}
        </nav>

        {/* Zone 3: Search trigger + Primary Auth/Account action */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchBarOpen((prev) => !prev)}
            aria-label="Buka pencarian"
            aria-expanded={searchBarOpen}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#292929] hover:bg-[#F6EFE3] transition-colors focus-visible:outline-2 focus-visible:outline-[#B4532E]"
          >
            <Search className="w-5 h-5" />
          </button>

          {firebaseUser ? (
            <button
              type="button"
              onClick={() => handleLinkClick('account')}
              className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-[#292929] text-white text-xs sm:text-sm font-medium hover:bg-[#3F3F3F] transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-[#B4532E]"
            >
              <User className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="max-w-[90px] sm:max-w-[110px] truncate">
                {userProfile?.displayName || firebaseUser.displayName || 'Akun Saya'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="px-3.5 sm:px-4 py-2 rounded-lg bg-[#B4532E] text-white text-xs sm:text-sm font-semibold hover:bg-[#9C4422] transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-[#292929]"
            >
              <span className="sm:hidden">Masuk</span>
              <span className="hidden sm:inline">Masuk / Daftar</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center text-[#292929] hover:bg-[#F6EFE3] transition-colors focus-visible:outline-2 focus-visible:outline-[#B4532E]"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Expandable Quick Search Bar */}
      {searchBarOpen && (
        <div className="border-t border-[#E9DFCE] bg-white px-4 py-3">
          <form
            onSubmit={handleQuickSearch}
            className="max-w-3xl mx-auto flex items-center gap-2"
          >
            <label htmlFor="navbar-quick-search" className="sr-only">
              Cari nama masakan atau bahan
            </label>
            <input
              id="navbar-quick-search"
              type="search"
              autoFocus
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Cari resep, misal: Rendang, Soto Ayam, Brownies..."
              className="flex-1 min-w-0 px-3.5 sm:px-4 py-2.5 rounded-lg bg-[#FFF9F0] border border-[#E9DFCE] text-sm text-[#292929] placeholder:text-[#8A8277] focus:outline-none focus:border-[#B4532E]"
            />
            <button
              type="submit"
              className="px-4 sm:px-5 py-2.5 rounded-lg bg-[#B4532E] text-white text-sm font-semibold hover:bg-[#9C4422] transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              Cari Resep
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menu seluler"
          className="lg:hidden border-t border-[#E9DFCE] bg-[#FFF9F0] px-4 py-4 space-y-1 shadow-md"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-medium flex items-center justify-between min-h-[44px] transition-colors ${
                  active
                    ? 'bg-white text-[#B4532E] font-semibold border border-[#E9DFCE]'
                    : 'text-[#292929] hover:bg-white/70'
                }`}
              >
                <span>{item.label}</span>
                {item.route === 'favorites' && favorites.length > 0 && (
                  <span className="text-sm text-[#B4532E] tabular-nums">
                    {favorites.length}
                  </span>
                )}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className={`w-full text-left px-4 py-3 rounded-xl text-base font-medium flex items-center gap-2 min-h-[44px] ${
                currentRoute === 'admin'
                  ? 'bg-white text-[#4F6647] font-semibold border border-[#E9DFCE]'
                  : 'text-[#4F6647] hover:bg-white/70'
              }`}
            >
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              Dashboard Admin
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
