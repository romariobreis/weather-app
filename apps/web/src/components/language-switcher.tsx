'use client';

import { useRouter } from 'next/navigation';
import { Globe } from 'lucide-react';
import {
  LANGUAGE_COOKIE_NAME,
  type Locale,
} from '@/lib/i18n/constants';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  currentLocale: Locale;
  label: string;
}

export function LanguageSwitcher({
  currentLocale,
  label,
}: LanguageSwitcherProps) {
  const router = useRouter();

  const handleSelect = (nextLocale: Locale) => {
    if (nextLocale === currentLocale) {
      return;
    }

    document.cookie = `${LANGUAGE_COOKIE_NAME}=${encodeURIComponent(nextLocale)}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  return (
    <div
      className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary/60 p-1"
      role="group"
      aria-label={label}
    >
      <Globe className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
      <button
        type="button"
        onClick={() => handleSelect('pt-BR')}
        aria-pressed={currentLocale === 'pt-BR'}
        className={cn(
          'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
          currentLocale === 'pt-BR'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        PT-BR
      </button>
      <button
        type="button"
        onClick={() => handleSelect('en')}
        aria-pressed={currentLocale === 'en'}
        className={cn(
          'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
          currentLocale === 'en'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        EN
      </button>
    </div>
  );
}
