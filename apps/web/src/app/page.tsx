import { cookies } from 'next/headers';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  CloudSun,
  Compass,
  Database,
  LayoutDashboard,
  Lock,
  LogIn,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { InteractiveWeatherPreview } from '@/components/landing/interactive-weather-preview';
import { LanguageSwitcher } from '@/components/language-switcher';
import { buttonVariants } from '@/components/ui/button';
import { getLandingDictionary } from '@/lib/i18n/dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';
import { cn } from '@/lib/utils';

const featureIcons = {
  forecast: CloudSun,
  favorites: Star,
  history: Compass,
  preferences: SlidersHorizontal,
} as const;

const provenanceIcons = {
  data: Database,
  auth: ShieldCheck,
  privacy: Lock,
} as const;

export default async function LandingPage() {
  const [locale, cookieStore] = await Promise.all([
    getRequestLocale(),
    cookies(),
  ]);
  const dict = getLandingDictionary(locale);
  const isAuthenticated = Boolean(
    cookieStore.get('access_token')?.value ||
      cookieStore.get('refresh_token')?.value,
  );

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
      >
        {dict.nav.skipToContent}
      </a>

      {/* Top Navigation */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/95">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg text-base font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display">{dict.nav.brand}</span>
          </Link>

          <nav
            aria-label={dict.nav.mainNavAria}
            className="flex items-center gap-2 sm:gap-3"
          >
            <LanguageSwitcher
              currentLocale={locale}
              label={dict.nav.languageLabel}
            />
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: 'default', size: 'sm' }),
                  'min-h-11 shrink-0 whitespace-nowrap px-3.5 sm:h-9 sm:min-h-0 sm:px-4',
                )}
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>{dict.nav.openDashboard}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: 'default', size: 'sm' }),
                  'min-h-11 shrink-0 whitespace-nowrap px-3.5 sm:h-9 sm:min-h-0 sm:px-4',
                )}
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{dict.nav.login}</span>
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:pb-24 lg:pt-20">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-6">
              <h1 className="font-display text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                {dict.hero.title}{' '}
                <span className="text-primary">{dict.hero.titleHighlight}</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {dict.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={isAuthenticated ? '/dashboard' : '/register'}
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'lg' }),
                    'min-h-11',
                  )}
                >
                  <span>
                    {isAuthenticated
                      ? dict.nav.openDashboard
                      : dict.hero.primaryCta}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {!isAuthenticated && (
                  <Link
                    href="/login"
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'lg' }),
                      'min-h-11',
                    )}
                  >
                    {dict.hero.secondaryCta}
                  </Link>
                )}
              </div>

              <ul className="grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
                {dict.hero.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground sm:text-sm"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <InteractiveWeatherPreview {...dict.preview} />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="border-t border-border bg-secondary/40 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
                <h2 className="font-display text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  {dict.features.title}
                </h2>
                <p className="max-w-md text-base leading-relaxed text-muted-foreground">
                  {dict.features.subtitle}
                </p>
              </div>

              <div className="lg:col-span-7">
                <ul className="divide-y divide-border border-y border-border">
                  {dict.features.items.map((feature) => {
                    const Icon = featureIcons[feature.id];
                    return (
                      <li key={feature.id} className="py-6">
                        <div className="flex items-start gap-3.5">
                          <Icon
                            className="mt-1 h-5 w-5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <div className="space-y-1.5">
                            <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                              {feature.title}
                            </h3>
                            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
                              {feature.description}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Provenance Strip */}
        <section
          aria-labelledby="provenance-heading"
          className="border-t border-border bg-background py-14 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2
              id="provenance-heading"
              className="font-display text-balance text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
            >
              {dict.provenance.title}
            </h2>

            <div className="mt-8 grid divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
              {dict.provenance.items.map((item) => {
                const Icon = provenanceIcons[item.id];
                return (
                  <div
                    key={item.id}
                    className="space-y-2 py-5 md:px-6 md:py-6 md:first:pl-0 md:last:pr-0"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Icon
                        className="h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl space-y-2.5">
                <h2 className="font-display text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {dict.cta.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {dict.cta.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={isAuthenticated ? '/dashboard' : '/register'}
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'lg' }),
                    'min-h-11 shrink-0',
                  )}
                >
                  <span>
                    {isAuthenticated
                      ? dict.nav.openDashboard
                      : dict.cta.primaryAction}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {!isAuthenticated && (
                  <Link
                    href="/login"
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'lg' }),
                      'min-h-11 shrink-0',
                    )}
                  >
                    {dict.cta.secondaryAction}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 text-xs text-muted-foreground sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-foreground">
              <CloudSun
                className="h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="font-medium">{dict.footer.tagline}</span>
            </div>
            <p className="text-muted-foreground">{dict.footer.attribution}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-h-0"
            >
              {dict.footer.loginLink}
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-h-0"
            >
              {dict.footer.registerLink}
            </Link>
            <LanguageSwitcher
              currentLocale={locale}
              label={dict.nav.languageLabel}
              compact
            />
          </div>
        </div>
      </footer>
    </div>
  );
}
