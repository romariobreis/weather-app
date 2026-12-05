'use client';

import { useTransition } from 'react';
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
  compact?: boolean;
}

const buttonBaseClassName =
  'inline-flex shrink-0 whitespace-nowrap items-center justify-center rounded-md min-h-11 min-w-10 px-2.5 text-xs font-medium transition-colors sm:min-h-0 sm:h-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait';

export function LanguageSwitcher({
  currentLocale,
  label,
  compact = false,
}: LanguageSwitcherProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSelect = (nextLocale: Locale) => {
    if (nextLocale === currentLocale || isPending) {
      return;
    }

    document.cookie = `${LANGUAGE_COOKIE_NAME}=${encodeURIComponent(nextLocale)}; path=/; max-age=31536000; SameSite=Lax`;
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div
      className={cn(
        'inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-lg border border-border bg-secondary/60 p-1 transition-opacity',
        isPending && 'opacity-70',
      )}
      role="group"
      aria-label={label}
      aria-busy={isPending}
    >
      {!compact && (
        <Globe
          className="ml-1.5 hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:block"
          aria-hidden="true"
        />
      )}
      <button
        type="button"
        onClick={() => handleSelect('pt-BR')}
        disabled={isPending}
        aria-pressed={currentLocale === 'pt-BR'}
        aria-label="Português (Brasil)"
        className={cn(
          buttonBaseClassName,
          currentLocale === 'pt-BR'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {compact ? (
          'PT'
        ) : (
          <>
            <span className="sm:hidden">PT</span>
            <span className="hidden sm:inline">PT-BR</span>
          </>
        )}
      </button>
      <button
        type="button"
        onClick={() => handleSelect('en')}
        disabled={isPending}
        aria-pressed={currentLocale === 'en'}
        aria-label="English"
        className={cn(
          buttonBaseClassName,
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
