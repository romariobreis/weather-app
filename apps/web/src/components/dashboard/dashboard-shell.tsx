'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CloudSun, Loader2, LogOut, User as UserIcon } from 'lucide-react';
import { PreferenceControls } from '@/components/dashboard/preference-controls';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  type AuthUser,
  fetchCurrentUserWithRefresh,
  logoutUser,
  type UpdateUserPreferencesInput,
  updateUserPreferences,
} from '@/lib/auth-client';
import {
  type AuthDictionary,
  getAuthDictionary,
} from '@/lib/i18n/auth-dictionaries';
import {
  applyThemePreference,
  syncLanguageCookie,
  userLanguageToLocale,
} from '@/lib/preferences';

interface DashboardShellProps {
  dict: AuthDictionary;
}

export function DashboardShell({ dict: initialDict }: DashboardShellProps) {
  const router = useRouter();
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [dict, setDict] = React.useState<AuthDictionary>(initialDict);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [isSavingPreference, setIsSavingPreference] = React.useState(false);
  const [preferenceError, setPreferenceError] = React.useState<string | null>(
    null,
  );

  React.useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const currentUser = await fetchCurrentUserWithRefresh();
        if (!active) {
          return;
        }
        if (!currentUser) {
          router.replace('/login');
          return;
        }
        setUser(currentUser);
        const locale = userLanguageToLocale(currentUser.language);
        setDict(getAuthDictionary(locale));
        syncLanguageCookie(locale);
        applyThemePreference(currentUser.theme);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadSession();
    return () => {
      active = false;
    };
  }, [router]);

  async function handlePreferenceUpdate(patch: UpdateUserPreferencesInput) {
    if (!user || isSavingPreference) {
      return;
    }

    const previousUser = user;
    const optimisticUser: AuthUser = {
      ...user,
      ...patch,
    };

    const hasChanged =
      optimisticUser.temperatureUnit !== previousUser.temperatureUnit ||
      optimisticUser.language !== previousUser.language ||
      optimisticUser.theme !== previousUser.theme;

    if (!hasChanged) {
      return;
    }

    setPreferenceError(null);
    setUser(optimisticUser);

    if (patch.language) {
      const nextLocale = userLanguageToLocale(patch.language);
      setDict(getAuthDictionary(nextLocale));
      syncLanguageCookie(nextLocale);
    }

    if (patch.theme) {
      applyThemePreference(patch.theme);
    }

    setIsSavingPreference(true);
    try {
      const result = await updateUserPreferences(patch);
      if (!result.ok || !result.data) {
        setUser(previousUser);
        if (patch.language) {
          const prevLocale = userLanguageToLocale(previousUser.language);
          setDict(getAuthDictionary(prevLocale));
          syncLanguageCookie(prevLocale);
        }
        if (patch.theme) {
          applyThemePreference(previousUser.theme);
        }
        if (result.status === 401) {
          router.replace('/login');
          return;
        }
        setPreferenceError(dict.dashboard.preferencesSaveError);
        return;
      }

      const persistedUser = result.data.user;
      setUser(persistedUser);
      const persistedLocale = userLanguageToLocale(persistedUser.language);
      setDict(getAuthDictionary(persistedLocale));
      syncLanguageCookie(persistedLocale);
      applyThemePreference(persistedUser.theme);
      if (patch.language) {
        router.refresh();
      }
    } catch {
      setUser(previousUser);
      if (patch.language) {
        const prevLocale = userLanguageToLocale(previousUser.language);
        setDict(getAuthDictionary(prevLocale));
        syncLanguageCookie(prevLocale);
      }
      if (patch.theme) {
        applyThemePreference(previousUser.theme);
      }
      setPreferenceError(dict.dashboard.preferencesSaveError);
    } finally {
      setIsSavingPreference(false);
    }
  }

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      router.replace('/login');
      router.refresh();
    }
  }

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4">
        <Loader2
          className="h-6 w-6 animate-spin text-primary"
          aria-hidden="true"
        />
        <p className="text-sm text-muted-foreground">
          {dict.dashboard.checkingSession}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>{dict.brand}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <PreferenceControls
              temperatureUnit={user.temperatureUnit}
              language={user.language}
              theme={user.theme}
              isSaving={isSavingPreference}
              dict={dict.dashboard}
              onChangeTemperatureUnit={(temperatureUnit) =>
                void handlePreferenceUpdate({ temperatureUnit })
              }
              onChangeLanguage={(language) =>
                void handlePreferenceUpdate({ language })
              }
              onChangeTheme={(theme) => void handlePreferenceUpdate({ theme })}
            />

            <div className="hidden items-center gap-2 rounded-lg border border-border/70 bg-secondary/50 px-3 py-1.5 text-xs lg:flex">
              <UserIcon
                className="h-3.5 w-3.5 text-primary"
                aria-hidden="true"
              />
              <span className="font-medium text-foreground">{user.name}</span>
              <span className="text-muted-foreground">· {user.email}</span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>
                {isLoggingOut
                  ? dict.dashboard.loggingOut
                  : dict.dashboard.logout}
              </span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        {preferenceError ? (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-300"
          >
            {preferenceError}
          </div>
        ) : null}

        <div className="mb-6 space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {dict.dashboard.welcomeBack}, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {dict.dashboard.signedInAs} {user.email}
          </p>
        </div>

        <Card className="border-border/80 bg-card/85">
          <CardHeader>
            <CardTitle>{dict.dashboard.readyTitle}</CardTitle>
            <CardDescription>{dict.dashboard.readyDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border/70 bg-secondary/35 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {dict.dashboard.preferencesSummary}
              </p>
              <div className="grid gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-lg bg-background/60 p-3">
                  <p className="text-xs text-muted-foreground">
                    {dict.dashboard.unitLabel}
                  </p>
                  <p className="mt-1 font-medium text-foreground">
                    {user.temperatureUnit === 'FAHRENHEIT' ? '°F' : '°C'}
                  </p>
                </div>
                <div className="rounded-lg bg-background/60 p-3">
                  <p className="text-xs text-muted-foreground">
                    {dict.dashboard.languagePreferenceLabel}
                  </p>
                  <p className="mt-1 font-medium text-foreground">
                    {user.language === 'EN'
                      ? 'English (EN)'
                      : 'Português (PT-BR)'}
                  </p>
                </div>
                <div className="rounded-lg bg-background/60 p-3">
                  <p className="text-xs text-muted-foreground">
                    {dict.dashboard.themeLabel}
                  </p>
                  <p className="mt-1 font-medium text-foreground">
                    {user.theme === 'LIGHT'
                      ? dict.dashboard.themeLight
                      : dict.dashboard.themeDark}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
