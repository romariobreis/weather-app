'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CloudSun, Loader2, LogOut, User as UserIcon } from 'lucide-react';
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
} from '@/lib/auth-client';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';

interface DashboardShellProps {
  dict: AuthDictionary;
}

export function DashboardShell({ dict }: DashboardShellProps) {
  const router = useRouter();
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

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
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>{dict.brand}</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg border border-border/70 bg-secondary/50 px-3 py-1.5 text-xs sm:flex">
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
                    {user.language === 'EN' ? 'English (EN)' : 'Português (PT-BR)'}
                  </p>
                </div>
                <div className="rounded-lg bg-background/60 p-3">
                  <p className="text-xs text-muted-foreground">
                    {dict.dashboard.themeLabel}
                  </p>
                  <p className="mt-1 font-medium text-foreground">
                    {user.theme === 'LIGHT' ? 'Light' : 'Dark'}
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
