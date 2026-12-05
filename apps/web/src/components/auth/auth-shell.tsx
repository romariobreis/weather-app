import Link from 'next/link';
import { CloudSun } from 'lucide-react';
import { LanguageSwitcher } from '@/components/language-switcher';
import type { Locale } from '@/lib/i18n/constants';

export interface AuthShellProps {
  locale: Locale;
  brand: string;
  languageLabel: string;
  skipToContent?: string;
  brandHomeAria?: string;
  children: React.ReactNode;
}

export function AuthShell({
  locale,
  brand,
  languageLabel,
  skipToContent,
  brandHomeAria,
  children,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
      >
        {skipToContent ?? 'Skip to main content'}
      </a>

      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            aria-label={brandHomeAria ?? brand}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-semibold tracking-tight text-foreground">
              {brand}
            </span>
          </Link>

          <LanguageSwitcher currentLocale={locale} label={languageLabel} />
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-12"
      >
        {children}
      </main>
    </div>
  );
}
