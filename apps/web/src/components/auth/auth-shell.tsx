import Link from 'next/link';
import { CloudSun } from 'lucide-react';
import { LanguageSwitcher } from '@/components/language-switcher';
import type { Locale } from '@/lib/i18n/constants';

interface AuthShellProps {
  locale: Locale;
  brand: string;
  languageLabel: string;
  children: React.ReactNode;
}

export function AuthShell({
  locale,
  brand,
  languageLabel,
  children,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[480px] bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.16),_rgba(15,23,42,0)_68%)]"
      />

      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>{brand}</span>
          </Link>

          <LanguageSwitcher currentLocale={locale} label={languageLabel} />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
