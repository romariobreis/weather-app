'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CloudSun, Loader2, LogOut, User as UserIcon } from 'lucide-react';
import { EmptyWeatherState } from '@/components/dashboard/empty-weather-state';
import { FavoritesPanel } from '@/components/dashboard/favorites-panel';
import { LocationSearchBar } from '@/components/dashboard/location-search-bar';
import { PreferenceControls } from '@/components/dashboard/preference-controls';
import { RecentSearchesPanel } from '@/components/dashboard/recent-searches-panel';
import { WeatherPanel } from '@/components/dashboard/weather-panel';
import { Button } from '@/components/ui/button';
import { onSessionExpired } from '@/lib/api-client';
import {
  type AuthUser,
  fetchCurrentUserWithRefresh,
  logoutUser,
  type UpdateUserPreferencesInput,
  updateUserPreferences,
} from '@/lib/auth-client';
import {
  addFavoriteLocation,
  type FavoriteLocationItem,
  fetchFavoriteLocations,
  removeFavoriteLocation,
  reorderFavoriteLocations,
} from '@/lib/favorites-client';
import {
  clearSearchHistory,
  deleteSearchEntry,
  fetchSearchHistory,
  type SearchEntryItem,
} from '@/lib/history-client';
import {
  type AuthDictionary,
  getAuthDictionary,
} from '@/lib/i18n/auth-dictionaries';
import { getHistoryDictionary } from '@/lib/i18n/history-dictionaries';
import { getWeatherDictionary } from '@/lib/i18n/weather-dictionaries';
import {
  applyThemePreference,
  syncLanguageCookie,
  userLanguageToLocale,
} from '@/lib/preferences';
import {
  type FetchWeatherParams,
  fetchWeatherForLocation,
  type LocationSuggestion,
  type WeatherLookupResponse,
} from '@/lib/weather-client';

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

  const [weatherData, setWeatherData] =
    React.useState<WeatherLookupResponse | null>(null);
  const [lastLookup, setLastLookup] = React.useState<FetchWeatherParams | null>(
    null,
  );
  const [isLoadingWeather, setIsLoadingWeather] = React.useState(false);
  const [isLocating, setIsLocating] = React.useState(false);
  const [weatherError, setWeatherError] = React.useState<string | null>(null);

  const [favorites, setFavorites] = React.useState<FavoriteLocationItem[]>([]);
  const [isLoadingFavorites, setIsLoadingFavorites] = React.useState(false);
  const [isMutatingFavorites, setIsMutatingFavorites] = React.useState(false);
  const [favoritesError, setFavoritesError] = React.useState<string | null>(
    null,
  );

  const [historyEntries, setHistoryEntries] = React.useState<SearchEntryItem[]>(
    [],
  );
  const [isLoadingHistory, setIsLoadingHistory] = React.useState(true);
  const [isClearingHistory, setIsClearingHistory] = React.useState(false);
  const [deletingHistoryId, setDeletingHistoryId] = React.useState<
    string | null
  >(null);
  const [historyError, setHistoryError] = React.useState<string | null>(null);
  const hasInitiatedWeatherRef = React.useRef(false);

  const activeLocale = user ? userLanguageToLocale(user.language) : 'pt-BR';
  const weatherDict = React.useMemo(
    () => getWeatherDictionary(activeLocale),
    [activeLocale],
  );
  const historyDict = React.useMemo(
    () => getHistoryDictionary(activeLocale),
    [activeLocale],
  );

  const handleSessionExpired = React.useCallback(() => {
    router.replace('/login');
  }, [router]);

  React.useEffect(() => {
    if (!user) {
      return;
    }

    let active = true;
    const unsubscribe = onSessionExpired(() => {
      if (active) {
        handleSessionExpired();
      }
    });

    const verifySession = async () => {
      try {
        const currentUser = await fetchCurrentUserWithRefresh();
        if (active && !currentUser) {
          handleSessionExpired();
        }
      } catch {
        // Ignore transient network errors during background session check.
      }
    };

    const intervalId = window.setInterval(() => {
      void verifySession();
    }, 60_000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void verifySession();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      active = false;
      unsubscribe();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [user, handleSessionExpired]);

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
        const locale = userLanguageToLocale(currentUser.language);
        const localeWeatherDict = getWeatherDictionary(locale);
        setDict(getAuthDictionary(locale));
        syncLanguageCookie(locale);
        applyThemePreference(currentUser.theme);

        setIsLoadingFavorites(true);
        let primaryFavorite: FavoriteLocationItem | undefined;
        try {
          const favResult = await fetchFavoriteLocations();
          if (!active) {
            return;
          }
          if (!favResult.ok || !favResult.data) {
            if (favResult.status === 401) {
              router.replace('/login');
              return;
            }
            setFavoritesError(localeWeatherDict.favoritesLoadError);
          } else {
            const loadedFavorites = favResult.data.favorites;
            setFavorites(loadedFavorites);
            primaryFavorite = loadedFavorites[0];
            if (primaryFavorite) {
              hasInitiatedWeatherRef.current = true;
            }
          }
        } catch {
          if (active) {
            setFavoritesError(localeWeatherDict.favoritesLoadError);
          }
        } finally {
          if (active) {
            setIsLoadingFavorites(false);
          }
        }

        setUser(currentUser);

        if (primaryFavorite) {
          const primaryParams: FetchWeatherParams = {
            lat: primaryFavorite.location.lat,
            lon: primaryFavorite.location.lon,
            source: 'favorite',
            name: primaryFavorite.location.name,
            state: primaryFavorite.location.state,
            country: primaryFavorite.location.country,
          };
          setLastLookup(primaryParams);
          setIsLoadingWeather(true);
          setWeatherError(null);
          try {
            const primaryWeather =
              await fetchWeatherForLocation(primaryParams);
            if (!active) {
              return;
            }
            if (!primaryWeather.ok || !primaryWeather.data) {
              if (primaryWeather.status === 401) {
                router.replace('/login');
                return;
              }
              setWeatherError(localeWeatherDict.weatherLoadError);
            } else {
              setWeatherData(primaryWeather.data);
            }
          } catch {
            if (active) {
              setWeatherError(localeWeatherDict.weatherLoadError);
            }
          } finally {
            if (active) {
              setIsLoadingWeather(false);
            }
          }
        }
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

  const refreshHistory = React.useCallback(async () => {
    try {
      const result = await fetchSearchHistory();
      if (!result.ok || !result.data) {
        if (result.status === 401) {
          handleSessionExpired();
          return null;
        }
        setHistoryError(historyDict.loadError);
        return null;
      }

      setHistoryError(null);
      setHistoryEntries(result.data.entries);
      return result.data.entries;
    } catch {
      setHistoryError(historyDict.loadError);
      return null;
    }
  }, [handleSessionExpired, historyDict.loadError]);

  const loadWeather = React.useCallback(
    async (params: FetchWeatherParams) => {
      hasInitiatedWeatherRef.current = true;
      setWeatherError(null);
      setIsLoadingWeather(true);
      setLastLookup(params);

      try {
        const result = await fetchWeatherForLocation(params);
        if (!result.ok || !result.data) {
          if (result.status === 401) {
            handleSessionExpired();
            return;
          }
          setWeatherError(weatherDict.weatherLoadError);
          return;
        }

        setWeatherData(result.data);
        if (params.source === 'search') {
          void refreshHistory();
        }
      } catch {
        setWeatherError(weatherDict.weatherLoadError);
      } finally {
        setIsLoadingWeather(false);
      }
    },
    [handleSessionExpired, refreshHistory, weatherDict.weatherLoadError],
  );

  React.useEffect(() => {
    if (!user) {
      return;
    }

    let active = true;

    async function loadInitialHistory() {
      setIsLoadingHistory(true);
      try {
        const result = await fetchSearchHistory();
        if (!active) {
          return;
        }
        if (!result.ok || !result.data) {
          if (result.status === 401) {
            handleSessionExpired();
            return;
          }
          setHistoryError(historyDict.loadError);
          return;
        }

        setHistoryError(null);
        setHistoryEntries(result.data.entries);

        if (
          !hasInitiatedWeatherRef.current &&
          result.data.entries.length > 0
        ) {
          const latest = result.data.entries[0].location;
          void loadWeather({
            lat: latest.lat,
            lon: latest.lon,
            source: 'favorite',
            name: latest.name,
            state: latest.state,
            country: latest.country,
          });
        }
      } catch {
        if (active) {
          setHistoryError(historyDict.loadError);
        }
      } finally {
        if (active) {
          setIsLoadingHistory(false);
        }
      }
    }

    void loadInitialHistory();
    return () => {
      active = false;
    };
    // Run once when the authenticated user session becomes available
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  function handleSelectHistoryEntry(entry: SearchEntryItem) {
    void loadWeather({
      lat: entry.location.lat,
      lon: entry.location.lon,
      source: 'search',
      name: entry.location.name,
      state: entry.location.state,
      country: entry.location.country,
    });
  }

  async function handleDeleteHistoryEntry(entryId: string) {
    if (deletingHistoryId || isClearingHistory) {
      return;
    }

    setHistoryError(null);
    setDeletingHistoryId(entryId);
    try {
      const result = await deleteSearchEntry(entryId);
      if (!result.ok) {
        if (result.status === 401) {
          handleSessionExpired();
          return;
        }
        setHistoryError(historyDict.updateError);
        return;
      }

      setHistoryEntries((prev) => prev.filter((item) => item.id !== entryId));
    } catch {
      setHistoryError(historyDict.updateError);
    } finally {
      setDeletingHistoryId(null);
    }
  }

  async function handleClearHistory() {
    if (isClearingHistory || historyEntries.length === 0) {
      return;
    }

    setHistoryError(null);
    setIsClearingHistory(true);
    try {
      const result = await clearSearchHistory();
      if (!result.ok) {
        if (result.status === 401) {
          handleSessionExpired();
          return;
        }
        setHistoryError(historyDict.updateError);
        return;
      }

      setHistoryEntries([]);
    } catch {
      setHistoryError(historyDict.updateError);
    } finally {
      setIsClearingHistory(false);
    }
  }

  function handleSelectSuggestion(suggestion: LocationSuggestion) {
    void loadWeather({
      lat: suggestion.lat,
      lon: suggestion.lon,
      source: 'search',
      name: suggestion.name,
      state: suggestion.state,
      country: suggestion.country,
    });
  }

  function handleSelectFavorite(favorite: FavoriteLocationItem) {
    void loadWeather({
      lat: favorite.location.lat,
      lon: favorite.location.lon,
      source: 'favorite',
      name: favorite.location.name,
      state: favorite.location.state,
      country: favorite.location.country,
    });
  }

  const activeLocationId = weatherData?.location.id ?? null;
  const isActiveLocationFavorite = React.useMemo(
    () =>
      activeLocationId !== null &&
      favorites.some((item) => item.locationId === activeLocationId),
    [activeLocationId, favorites],
  );

  async function handleToggleFavorite() {
    if (!weatherData || isMutatingFavorites) {
      return;
    }

    const targetLocationId = weatherData.location.id;
    setFavoritesError(null);
    setIsMutatingFavorites(true);

    try {
      if (isActiveLocationFavorite) {
        const result = await removeFavoriteLocation(targetLocationId);
        if (!result.ok) {
          if (result.status === 401) {
            handleSessionExpired();
            return;
          }
          setFavoritesError(weatherDict.favoriteActionError);
          return;
        }
        setFavorites((prev) =>
          prev
            .filter((item) => item.locationId !== targetLocationId)
            .map((item, idx) => ({ ...item, position: idx })),
        );
      } else {
        const result = await addFavoriteLocation(targetLocationId);
        if (!result.ok || !result.data) {
          if (result.status === 401) {
            handleSessionExpired();
            return;
          }
          if (result.code === 'FAVORITE_LIMIT_REACHED') {
            setFavoritesError(weatherDict.favoriteLimitReached);
            return;
          }
          setFavoritesError(weatherDict.favoriteActionError);
          return;
        }
        const created = result.data.favorite;
        setFavorites((prev) =>
          [...prev.filter((item) => item.id !== created.id), created].sort(
            (a, b) => a.position - b.position,
          ),
        );
      }
    } catch {
      setFavoritesError(weatherDict.favoriteActionError);
    } finally {
      setIsMutatingFavorites(false);
    }
  }

  async function handleRemoveFavorite(locationId: string) {
    if (isMutatingFavorites) {
      return;
    }
    setFavoritesError(null);
    setIsMutatingFavorites(true);

    try {
      const result = await removeFavoriteLocation(locationId);
      if (!result.ok) {
        if (result.status === 401) {
          handleSessionExpired();
          return;
        }
        setFavoritesError(weatherDict.favoriteActionError);
        return;
      }

      setFavorites((prev) =>
        prev
          .filter((item) => item.locationId !== locationId)
          .map((item, idx) => ({ ...item, position: idx })),
      );
    } catch {
      setFavoritesError(weatherDict.favoriteActionError);
    } finally {
      setIsMutatingFavorites(false);
    }
  }

  async function applyFavoritesOrder(nextOrder: FavoriteLocationItem[]) {
    if (isMutatingFavorites) {
      return;
    }

    const previous = favorites;
    const optimistic = nextOrder.map((item, idx) => ({
      ...item,
      position: idx,
    }));
    setFavoritesError(null);
    setFavorites(optimistic);
    setIsMutatingFavorites(true);

    try {
      const result = await reorderFavoriteLocations(
        optimistic.map((item) => item.id),
      );
      if (!result.ok || !result.data) {
        setFavorites(previous);
        if (result.status === 401) {
          handleSessionExpired();
          return;
        }
        setFavoritesError(weatherDict.favoriteReorderError);
        return;
      }
      setFavorites(result.data.favorites);
    } catch {
      setFavorites(previous);
      setFavoritesError(weatherDict.favoriteReorderError);
    } finally {
      setIsMutatingFavorites(false);
    }
  }

  function handleMakePrimary(favoriteId: string) {
    const target = favorites.find((item) => item.id === favoriteId);
    if (!target) {
      return;
    }
    const nextOrder = [
      target,
      ...favorites.filter((item) => item.id !== favoriteId),
    ];
    void applyFavoritesOrder(nextOrder);
  }

  function handleMoveFavorite(favoriteId: string, direction: 'up' | 'down') {
    const index = favorites.findIndex((item) => item.id === favoriteId);
    if (index === -1) {
      return;
    }
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= favorites.length) {
      return;
    }
    const nextOrder = [...favorites];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIndex, 0, moved);
    void applyFavoritesOrder(nextOrder);
  }

  function handleUseMyLocation() {
    setWeatherError(null);

    if (
      typeof navigator === 'undefined' ||
      !('geolocation' in navigator) ||
      !navigator.geolocation
    ) {
      setWeatherError(weatherDict.geolocationUnsupported);
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        void loadWeather({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          source: 'geolocation',
        });
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setWeatherError(weatherDict.geolocationPermissionDenied);
        } else if (error.code === error.TIMEOUT) {
          setWeatherError(weatherDict.geolocationTimeout);
        } else {
          setWeatherError(weatherDict.geolocationUnavailable);
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  }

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
        if (lastLookup) {
          void loadWeather({
            ...lastLookup,
            source: 'favorite',
          });
        }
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

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        {preferenceError ? (
          <div
            role="alert"
            className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-300"
          >
            {preferenceError}
          </div>
        ) : null}

        <div className="space-y-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {dict.dashboard.welcomeBack}, {user.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              {dict.dashboard.signedInAs} {user.email}
            </p>
          </div>

          <LocationSearchBar
            dict={weatherDict}
            isLocating={isLocating}
            isLoadingWeather={isLoadingWeather}
            onSelectSuggestion={handleSelectSuggestion}
            onUseMyLocation={handleUseMyLocation}
            onSessionExpired={handleSessionExpired}
          />

          <RecentSearchesPanel
            entries={historyEntries}
            activeLocationId={weatherData?.location.id ?? null}
            locale={activeLocale}
            dict={historyDict}
            isLoading={isLoadingHistory}
            isClearing={isClearingHistory}
            deletingEntryId={deletingHistoryId}
            error={historyError}
            onSelectEntry={handleSelectHistoryEntry}
            onDeleteEntry={(entryId) => void handleDeleteHistoryEntry(entryId)}
            onClearHistory={() => void handleClearHistory()}
          />
        </div>

        {weatherError ? (
          <div
            role="alert"
            className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300"
          >
            {weatherError}
          </div>
        ) : null}

        {favoritesError ? (
          <div
            role="alert"
            className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300"
          >
            {favoritesError}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="min-w-0 space-y-6">
            {isLoadingWeather && !weatherData ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/70 bg-card/70 py-16">
                <Loader2
                  className="h-7 w-7 animate-spin text-primary"
                  aria-hidden="true"
                />
                <p className="text-sm text-muted-foreground">
                  {weatherDict.loadingWeather}
                </p>
              </div>
            ) : weatherData ? (
              <div className="relative">
                {isLoadingWeather ? (
                  <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                    <span>{weatherDict.loadingWeather}</span>
                  </div>
                ) : null}
                <WeatherPanel
                  data={weatherData}
                  temperatureUnit={user.temperatureUnit}
                  locale={activeLocale}
                  dict={weatherDict}
                  isFavorite={isActiveLocationFavorite}
                  isTogglingFavorite={isMutatingFavorites}
                  onToggleFavorite={() => void handleToggleFavorite()}
                />
              </div>
            ) : (
              <EmptyWeatherState
                dict={weatherDict}
                isLocating={isLocating}
                onUseMyLocation={handleUseMyLocation}
              />
            )}
          </div>

          <aside className="min-w-0">
            <FavoritesPanel
              favorites={favorites}
              activeLocationId={activeLocationId}
              isLoading={isLoadingFavorites}
              isMutating={isMutatingFavorites}
              dict={weatherDict}
              onSelectFavorite={handleSelectFavorite}
              onMakePrimary={handleMakePrimary}
              onMoveFavorite={handleMoveFavorite}
              onRemoveFavorite={(locationId) =>
                void handleRemoveFavorite(locationId)
              }
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
