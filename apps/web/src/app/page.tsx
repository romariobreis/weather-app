import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  CloudSun,
  Compass,
  Droplets,
  LogIn,
  SlidersHorizontal,
  Star,
  Thermometer,
  Wind,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/language-switcher';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getLandingDictionary } from '@/lib/i18n/dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';
import { cn } from '@/lib/utils';

const featureIcons = {
  forecast: CloudSun,
  favorites: Star,
  history: Compass,
  preferences: SlidersHorizontal,
} as const;

export default async function LandingPage() {
  const locale = await getRequestLocale();
  const dict = getLandingDictionary(locale);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      {/* Ambient atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.18),_rgba(15,23,42,0)_68%)]"
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>{dict.nav.brand}</span>
          </Link>

          <div className="flex items-center gap-3">
            <LanguageSwitcher
              currentLocale={locale}
              label={dict.nav.languageLabel}
            />
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'px-4')}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{dict.nav.login}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <Badge>{dict.hero.badge}</Badge>

              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                {dict.hero.title}{' '}
                <span className="bg-gradient-to-r from-sky-300 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                  {dict.hero.titleHighlight}
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {dict.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/register"
                  className={cn(buttonVariants({ variant: 'default', size: 'lg' }))}
                >
                  <span>{dict.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/login"
                  className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
                >
                  {dict.hero.secondaryCta}
                </Link>
              </div>

              <ul className="grid gap-2.5 pt-4 sm:grid-cols-3">
                {dict.hero.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Atmospheric Weather Preview Card */}
            <div className="lg:col-span-5">
              <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-sky-950/70 shadow-2xl shadow-sky-950/40">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {dict.preview.locationLabel}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {dict.preview.condition}
                      </p>
                    </div>
                    <Badge variant="default">
                      <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>{dict.preview.primaryBadge}</span>
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="flex items-end justify-between">
                    <div className="flex items-start gap-3">
                      <span className="text-6xl font-bold tracking-tighter text-foreground">
                        24°C
                      </span>
                    </div>
                    <CloudSun
                      className="h-16 w-16 text-sky-300"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-background/40 p-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Thermometer className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>{dict.preview.feelsLike}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Droplets className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>{dict.preview.humidity}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Wind className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>{dict.preview.wind}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {dict.preview.forecastTitle}
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {dict.preview.days.map((day) => (
                        <div
                          key={day.day}
                          className="flex flex-col items-center rounded-xl border border-border/60 bg-background/40 px-2 py-2.5 text-center"
                        >
                          <span className="text-xs font-medium text-foreground">
                            {day.day}
                          </span>
                          <span className="mt-1 text-[11px] text-muted-foreground">
                            {day.condition}
                          </span>
                          <span className="mt-2 text-xs font-semibold text-foreground">
                            {day.high}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {day.low}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="border-t border-border/60 bg-card/30 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                {dict.features.eyebrow}
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {dict.features.heading}
              </h2>
              <p className="text-base text-muted-foreground">
                {dict.features.subheading}
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {dict.features.items.map((feature) => {
                const Icon = featureIcons[feature.id];
                return (
                  <Card
                    key={feature.id}
                    className="border-border/70 bg-card/80 transition-colors hover:border-primary/40"
                  >
                    <CardHeader>
                      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <Card className="border-primary/25 bg-gradient-to-r from-sky-950/60 via-card to-slate-900/90">
            <CardContent className="flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-xl space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {dict.cta.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {dict.cta.description}
                </p>
              </div>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: 'default', size: 'lg' }),
                  'shrink-0',
                )}
              >
                <span>{dict.cta.button}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <CloudSun className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>{dict.footer.tagline}</span>
          </div>
          <span>PT-BR · EN</span>
        </div>
      </footer>
    </div>
  );
}
