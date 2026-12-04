import { useState } from 'react';
import {
  CakeSlice,
  Coffee,
  Flame,
  Leaf,
  Soup,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import type { VisualTheme } from '../types/recipe';

interface RecipeMediaProps {
  imageUrl?: string;
  title: string;
  visualTheme?: VisualTheme;
  category?: string;
  className?: string;
}

const THEME_PALETTES: Record<
  VisualTheme,
  { bg: string; accent: string; ring: string; label: string }
> = {
  wok: {
    bg: 'from-[#F7EDE0] via-[#FFF9F0] to-[#F2E2CE]',
    accent: 'text-[#B4532E]',
    ring: 'border-[#D9825B]/25',
    label: 'Tumisan & Wajan',
  },
  braise: {
    bg: 'from-[#EFE4D6] via-[#FBF5EC] to-[#E5D3BE]',
    accent: 'text-[#7C3A21]',
    ring: 'border-[#B4532E]/25',
    label: 'Masak Perlahan',
  },
  soup: {
    bg: 'from-[#EBF1E7] via-[#FFF9F0] to-[#DCE6D5]',
    accent: 'text-[#4F6647]',
    ring: 'border-[#829879]/30',
    label: 'Sajian Berkuah',
  },
  grill: {
    bg: 'from-[#F5E8DC] via-[#FFF9F0] to-[#EAD2BC]',
    accent: 'text-[#B4532E]',
    ring: 'border-[#D9825B]/30',
    label: 'Bakar & Panggang',
  },
  sambal: {
    bg: 'from-[#F9E7DF] via-[#FFF9F0] to-[#F2CFC1]',
    accent: 'text-[#9F3A1D]',
    ring: 'border-[#D9825B]/35',
    label: 'Pedas & Sambal',
  },
  pastry: {
    bg: 'from-[#F4ECE3] via-[#FFF9F0] to-[#EAE0D5]',
    accent: 'text-[#6E493A]',
    ring: 'border-[#D9825B]/25',
    label: 'Kue & Panggang',
  },
  drink: {
    bg: 'from-[#E9F0EA] via-[#FFF9F0] to-[#D8E5DA]',
    accent: 'text-[#3F593A]',
    ring: 'border-[#829879]/30',
    label: 'Minuman Segar',
  },
  salad: {
    bg: 'from-[#EBF2E8] via-[#FFF9F0] to-[#DCE8D8]',
    accent: 'text-[#4F6647]',
    ring: 'border-[#829879]/30',
    label: 'Sayur & Segar',
  },
};

function ThemeIcon({ theme, className }: { theme: VisualTheme; className?: string }) {
  switch (theme) {
    case 'soup':
      return <Soup className={className} strokeWidth={1.5} />;
    case 'sambal':
    case 'grill':
      return <Flame className={className} strokeWidth={1.5} />;
    case 'pastry':
      return <CakeSlice className={className} strokeWidth={1.5} />;
    case 'drink':
      return <Coffee className={className} strokeWidth={1.5} />;
    case 'salad':
      return <Leaf className={className} strokeWidth={1.5} />;
    case 'braise':
      return <UtensilsCrossed className={className} strokeWidth={1.5} />;
    default:
      return <Utensils className={className} strokeWidth={1.5} />;
  }
}

export function RecipeMedia({
  imageUrl,
  title,
  visualTheme = 'wok',
  category,
  className = '',
}: RecipeMediaProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = THEME_PALETTES[visualTheme] || THEME_PALETTES.wok;

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${palette.bg} flex flex-col items-center justify-center p-6 text-center relative overflow-hidden select-none ${className}`}
      role="img"
      aria-label={`Ilustrasi hidangan ${title}`}
    >
      {/* Subtle botanical ceramic plate rings */}
      <div
        className={`w-28 h-28 rounded-full border ${palette.ring} flex items-center justify-center bg-white/60 shadow-xs`}
      >
        <div
          className={`w-20 h-20 rounded-full border border-dashed ${palette.ring} flex items-center justify-center`}
        >
          <ThemeIcon theme={visualTheme} className={`w-9 h-9 ${palette.accent}`} />
        </div>
      </div>
      <span className="mt-3 text-[11px] font-medium tracking-wide text-[#5C564E] max-w-[85%] truncate">
        {category || palette.label}
      </span>
    </div>
  );
}
