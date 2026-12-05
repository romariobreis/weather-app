'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CloudSun,
  Loader2,
  LogOut,
  Menu,
  RotateCcw,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import { EmptyWeatherState } from '@/components/dashboard/empty-weather-state';
import { FavoritesPanel } from '@/components/dashboard/favorites-panel';
import { LocationSearchBar } from '@/components/dashboard/location-search-bar';
import {
  PreferenceControls,
  type PreferenceSavingState,
} from '@/components/dashboard/preference-controls';
import { RecentSearchesPanel } from '@/components/dashboard/recent-searches-panel';
import { WeatherPanel } from '@/components/dashboard/weather-panel';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
  formatLocationLabel,
  type LocationSuggestion,
  type WeatherLookupResponse,
} from '@/lib/weather-client';

interface DashboardShellProps {
  dict: AuthDictionary;
}

interface UndoFavoriteState {
  favorite: FavoriteLocationItem;
  wasPrimary: boolean;
}

function WeatherLoadingSkeleton({ label }: { label: string }) {
  return (
    <div className="space-y-6" role="status" aria-busy="true" aria-label={label}>
      <span className="sr-only">{label}</span>

      <Card className="overflow-hidden border-border/80 bg-card/90">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="h-7 w-52 animate-pulse rounded-lg bg-muted" />
              <div className="h-4 w-40 animate-pulse rounded bg-muted/80" />
            </div>
            <div className="h-9 w-32 animate-pulse rounded-lg bg-muted" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 animate-pulse rounded-2xl bg-muted" />
              <div className="space-y-2.5">
                <div className="h-12 w-28 animate-pulse rounded-lg bg-muted" />
                <div className="h-4 w-36 animate-pulse rounded bg-muted/80" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border/70 bg-border/60 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-2 bg-card/95 px-3.5 py-2.5">
                  <div className="h-3.5 w-16 animate-pulse rounded bg-muted/80" />
                  <div className="h-4 w-14 animate-pulse rounded bg-muted" />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/90">
        <CardHeader>
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="h-4 w-64 animate-pulse rounded bg-muted/80" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col gap-2.5 rounded-xl border border-border/70 bg-secondary/30 p-3.5"
              >
                <div className="space-y-1.5">
                  <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-12 animate-pulse rounded bg-muted/80" />
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-10 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-8 animate-pulse rounded bg-muted/80" />
                  </div>
                </div>
                <div className="h-3 w-20 animate-pulse rounded bg-muted/80" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function DashboardShell({ dict: initialDict }: DashboardShellProps) {
  const router = useRouter();
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [dict, setDict] = React.useState<AuthDictionary>(initialDict);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [savingKeys, setSavingKeys] = React.useState<PreferenceSavingState>({});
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
  const [isLoadingFavorites, setIsLoadingFavorites] = React.useState(true);
  const [isMutatingFavorites, setIsMutatingFavorites] = React.useState(false);
  const [favoritesError, setFavoritesError] = React.useState<string | null>(
    null,
  );
  const [undoFavorite, setUndoFavorite] =
    React.useState<UndoFavoriteState | null>(null);
  const [isRestoringFavorite, setIsRestoringFavorite] = React.useState(false);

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
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const headerRef = React.useRef<HTMLElement | null>(null);
  const undoTimerRef = React.useRef<number | null>(null);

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
    router.replace('/login?reason=session_expired');
  }, [router]);

  const clearUndoTimer = React.useCallback(() => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, []);

  const scheduleUndoFavorite = React.useCallback(
    (favorite: FavoriteLocationItem, wasPrimary: boolean) => {
      clearUndoTimer();
      setUndoFavorite({ favorite, wasPrimary });
      undoTimerRef.current = window.setTimeout(() => {
        setUndoFavorite(null);
        undoTimerRef.current = null;
      }, 6000);
    },
    [clearUndoTimer],
  );

  React.useEffect(() => {
    return () => {
      clearUndoTimer();
    };
  }, [clearUndoTimer]);

  React.useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    }

    function handleOutsideClick(event: MouseEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isMobileMenuOpen]);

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

    async function loadInitialWeather(
      params: FetchWeatherParams,
      loadErrorMessage: string,
    ) {
      hasInitiatedWeatherRef.current = true;
      setLastLookup(params);
      setIsLoadingWeather(true);
      setWeatherError(null);
      try {
        const result = await fetchWeatherForLocation(params);
        if (!active) {
          return;
        }
        if (!result.ok || !result.data) {
          if (result.status === 401) {
            router.replace('/login');
            return;
          }
          setWeatherError(loadErrorMessage);
          return;
        }
        setWeatherData(result.data);
      } catch {
        if (active) {
          setWeatherError(loadErrorMessage);
        }
      } finally {
        if (active) {
          setIsLoadingWeather(false);
        }
      }
    }

    async function loadSession() {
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
      const localeHistoryDict = getHistoryDictionary(locale);

      setDict(getAuthDictionary(locale));
      syncLanguageCookie(locale);
      applyThemePreference(currentUser.theme);

      // Paint the dashboard shell immediately once auth resolves
      setUser(currentUser);
      setIsLoading(false);

      setIsLoadingFavorites(true);
      setIsLoadingHistory(true);

      let loadedHistory: SearchEntryItem[] = [];

      const favoritesTask = (async () => {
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
            return;
          }

          const loadedFavorites = favResult.data.favorites;
          setFavorites(loadedFavorites);

          const primaryFavorite = loadedFavorites[0];
          if (primaryFavorite && !hasInitiatedWeatherRef.current) {
            void loadInitialWeather(
              {
                lat: primaryFavorite.location.lat,
                lon: primaryFavorite.location.lon,
                source: 'favorite',
                name: primaryFavorite.location.name,
                state: primaryFavorite.location.state,
                country: primaryFavorite.location.country,
              },
              localeWeatherDict.weatherLoadError,
            );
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
      })();

      const historyTask = (async () => {
        try {
          const historyResult = await fetchSearchHistory();
          if (!active) {
            return;
          }
          if (!historyResult.ok || !historyResult.data) {
            if (historyResult.status === 401) {
              router.replace('/login');
              return;
            }
            setHistoryError(localeHistoryDict.loadError);
            return;
          }

          setHistoryError(null);
          loadedHistory = historyResult.data.entries;
          setHistoryEntries(loadedHistory);
        } catch {
          if (active) {
            setHistoryError(localeHistoryDict.loadError);
          }
        } finally {
          if (active) {
            setIsLoadingHistory(false);
          }
        }
      })();

      await Promise.all([favoritesTask, historyTask]);

      if (!active) {
        return;
      }

      if (!hasInitiatedWeatherRef.current && loadedHistory.length > 0) {
        const latest = loadedHistory[0].location;
        void loadInitialWeather(
          {
            lat: latest.lat,
            lon: latest.lon,
            source: 'favorite',
            name: latest.name,
            state: latest.state,
            country: latest.country,
          },
          localeWeatherDict.weatherLoadError,
        );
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
        const removedIndex = favorites.findIndex(
          (item) => item.locationId === targetLocationId,
        );
        const removedItem = removedIndex >= 0 ? favorites[removedIndex] : null;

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
        if (removedItem) {
          scheduleUndoFavorite(removedItem, removedIndex === 0);
        }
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

    const removedIndex = favorites.findIndex(
      (item) => item.locationId === locationId,
    );
    const removedItem = removedIndex >= 0 ? favorites[removedIndex] : null;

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
      if (removedItem) {
        scheduleUndoFavorite(removedItem, removedIndex === 0);
      }
    } catch {
      setFavoritesError(weatherDict.favoriteActionError);
    } finally {
      setIsMutatingFavorites(false);
    }
  }

  async function handleUndoRemoveFavorite() {
    if (!undoFavorite || isRestoringFavorite || isMutatingFavorites) {
      return;
    }

    const target = undoFavorite;
    clearUndoTimer();
    setIsRestoringFavorite(true);
    setFavoritesError(null);

    try {
      const result = await addFavoriteLocation(target.favorite.locationId);
      if (!result.ok || !result.data) {
        if (result.status === 401) {
          handleSessionExpired();
          return;
        }
        setFavoritesError(weatherDict.favoriteRestoredError);
        setUndoFavorite(null);
        return;
      }

      const restored = result.data.favorite;

      if (target.wasPrimary) {
        const nextIds = [
          restored.id,
          ...favorites
            .filter((item) => item.id !== restored.id)
            .map((item) => item.id),
        ];
        const reorderResult = await reorderFavoriteLocations(nextIds);
        if (reorderResult.ok && reorderResult.data) {
          setFavorites(reorderResult.data.favorites);
        } else {
          setFavorites((prev) =>
            [restored, ...prev.filter((item) => item.id !== restored.id)].map(
              (item, idx) => ({ ...item, position: idx }),
            ),
          );
        }
      } else {
        setFavorites((prev) =>
          [...prev.filter((item) => item.id !== restored.id), restored].sort(
            (a, b) => a.position - b.position,
          ),
        );
      }

      setUndoFavorite(null);
    } catch {
      setFavoritesError(weatherDict.favoriteRestoredError);
      setUndoFavorite(null);
    } finally {
      setIsRestoringFavorite(false);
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
    const patchKeys = Object.keys(patch) as Array<
      keyof UpdateUserPreferencesInput
    >;
    if (!user || patchKeys.length === 0) {
      return;
    }

    if (patchKeys.some((key) => savingKeys[key])) {
      return;
    }

    const previousTemperatureUnit = user.temperatureUnit;
    const previousLanguage = user.language;
    const previousTheme = user.theme;

    const hasChanged =
      (patch.temperatureUnit !== undefined &&
        patch.temperatureUnit !== previousTemperatureUnit) ||
      (patch.language !== undefined && patch.language !== previousLanguage) ||
      (patch.theme !== undefined && patch.theme !== previousTheme);

    if (!hasChanged) {
      return;
    }

    setPreferenceError(null);
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));

    if (patch.language) {
      const nextLocale = userLanguageToLocale(patch.language);
      setDict(getAuthDictionary(nextLocale));
      syncLanguageCookie(nextLocale);
    }

    if (patch.theme) {
      applyThemePreference(patch.theme);
    }

    setSavingKeys((prev) => {
      const next = { ...prev };
      for (const key of patchKeys) {
        next[key] = true;
      }
      return next;
    });

    const revertPatchedFields = () => {
      setUser((prev) => {
        if (!prev) {
          return prev;
        }
        return {
          ...prev,
          ...(patch.temperatureUnit !== undefined
            ? { temperatureUnit: previousTemperatureUnit }
            : {}),
          ...(patch.language !== undefined
            ? { language: previousLanguage }
            : {}),
          ...(patch.theme !== undefined ? { theme: previousTheme } : {}),
        };
      });
      if (patch.language) {
        const prevLocale = userLanguageToLocale(previousLanguage);
        setDict(getAuthDictionary(prevLocale));
        syncLanguageCookie(prevLocale);
      }
      if (patch.theme) {
        applyThemePreference(previousTheme);
      }
    };

    try {
      const result = await updateUserPreferences(patch);
      if (!result.ok || !result.data) {
        revertPatchedFields();
        if (result.status === 401) {
          router.replace('/login');
          return;
        }
        setPreferenceError(dict.dashboard.preferencesSaveError);
        return;
      }

      const persistedUser = result.data.user;
      setUser((prev) => {
        if (!prev) {
          return persistedUser;
        }
        return {
          ...prev,
          ...(patch.temperatureUnit !== undefined
            ? { temperatureUnit: persistedUser.temperatureUnit }
            : {}),
          ...(patch.language !== undefined
            ? { language: persistedUser.language }
            : {}),
          ...(patch.theme !== undefined ? { theme: persistedUser.theme } : {}),
        };
      });

      if (patch.language) {
        const persistedLocale = userLanguageToLocale(persistedUser.language);
        setDict(getAuthDictionary(persistedLocale));
        syncLanguageCookie(persistedLocale);
        router.refresh();
        if (lastLookup) {
          void loadWeather({
            ...lastLookup,
            source: 'favorite',
          });
        }
      }

      if (patch.theme) {
        applyThemePreference(persistedUser.theme);
      }
    } catch {
      revertPatchedFields();
      setPreferenceError(dict.dashboard.preferencesSaveError);
    } finally {
      setSavingKeys((prev) => {
        const next = { ...prev };
        for (const key of patchKeys) {
          delete next[key];
        }
        return next;
      });
    }
  }

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }
    setIsMobileMenuOpen(false);
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      router.replace('/login');
      router.refresh();
    }
  }

  function handleFocusSearch() {
    searchInputRef.current?.focus();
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

  const showDedicatedWeatherError =
    Boolean(weatherError) && !weatherData && !isLoadingWeather;

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
      >
        {dict.dashboard.skipToContent}
      </a>

      <header
        ref={headerRef}
        className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg text-base font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>{dict.brand}</span>
          </Link>

          <div className="hidden items-center gap-3 lg:flex">
            <PreferenceControls
              temperatureUnit={user.temperatureUnit}
              language={user.language}
              theme={user.theme}
              savingKeys={savingKeys}
              dict={dict.dashboard}
              onChangeTemperatureUnit={(temperatureUnit) =>
                void handlePreferenceUpdate({ temperatureUnit })
              }
              onChangeLanguage={(language) =>
                void handlePreferenceUpdate({ language })
              }
              onChangeTheme={(theme) => void handlePreferenceUpdate({ theme })}
            />

            <div
              className="flex max-w-44 items-center gap-2 rounded-lg border border-border/70 bg-secondary/50 px-3 py-1.5 text-xs"
              title={`${user.name} · ${user.email}`}
            >
              <UserIcon
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="truncate font-medium text-foreground">
                {user.name}
              </span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="shrink-0"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>
                {isLoggingOut
                  ? dict.dashboard.loggingOut
                  : dict.dashboard.logout}
              </span>
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="dashboard-mobile-menu"
            aria-label={
              isMobileMenuOpen
                ? dict.dashboard.closeMenu
                : dict.dashboard.openMenu
            }
            className="min-h-11 min-w-11 shrink-0 p-0 lg:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        </div>

        {isMobileMenuOpen ? (
          <div
            id="dashboard-mobile-menu"
            className="border-t border-border/70 bg-background/95 px-4 py-4 shadow-md sm:px-6 lg:hidden"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-4">
              <div className="flex items-center gap-2.5 rounded-lg border border-border/70 bg-secondary/50 px-3 py-2 text-xs">
                <UserIcon
                  className="h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">
                    {user.name}
                  </p>
                  <p className="truncate text-muted-foreground">{user.email}</p>
                </div>
              </div>

              <PreferenceControls
                temperatureUnit={user.temperatureUnit}
                language={user.language}
                theme={user.theme}
                savingKeys={savingKeys}
                dict={dict.dashboard}
                onChangeTemperatureUnit={(temperatureUnit) =>
                  void handlePreferenceUpdate({ temperatureUnit })
                }
                onChangeLanguage={(language) =>
                  void handlePreferenceUpdate({ language })
                }
                onChangeTheme={(theme) =>
                  void handlePreferenceUpdate({ theme })
                }
              />

              <Button
                type="button"
                variant="outline"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="min-h-11 w-full justify-center gap-2"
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
        ) : null}
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-5 sm:px-6 sm:py-6"
      >
        <h1 className="sr-only">
          {dict.dashboard.welcomeBack}, {user.name}
        </h1>

        {preferenceError ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-700 dark:text-red-300"
          >
            <span>{preferenceError}</span>
            <button
              type="button"
              onClick={() => setPreferenceError(null)}
              aria-label={weatherDict.dismiss}
              title={weatherDict.dismiss}
              className="inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-md text-current transition-colors hover:bg-red-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="space-y-3">
          <LocationSearchBar
            dict={weatherDict}
            isLocating={isLocating}
            isLoadingWeather={isLoadingWeather}
            onSelectSuggestion={handleSelectSuggestion}
            onUseMyLocation={handleUseMyLocation}
            onSessionExpired={handleSessionExpired}
            inputRef={searchInputRef}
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

        {weatherError && !showDedicatedWeatherError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
          >
            <span className="min-w-0 flex-1">{weatherError}</span>
            <div className="flex shrink-0 items-center gap-2">
              {lastLookup ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void loadWeather(lastLookup)}
                  disabled={isLoadingWeather}
                  className="h-8 gap-1.5 border-red-500/40 bg-background/80 text-xs text-foreground hover:bg-background"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{weatherDict.retry}</span>
                </Button>
              ) : null}
              <button
                type="button"
                onClick={() => setWeatherError(null)}
                aria-label={weatherDict.dismiss}
                title={weatherDict.dismiss}
                className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-current transition-colors hover:bg-red-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {favoritesError ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
          >
            <span className="min-w-0 flex-1">{favoritesError}</span>
            <button
              type="button"
              onClick={() => setFavoritesError(null)}
              aria-label={weatherDict.dismiss}
              title={weatherDict.dismiss}
              className="inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-md text-current transition-colors hover:bg-red-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="min-w-0 space-y-6">
            {isLoadingWeather && !weatherData ? (
              <WeatherLoadingSkeleton label={weatherDict.loadingWeather} />
            ) : showDedicatedWeatherError ? (
              <Card
                role="alert"
                className="border-red-500/35 bg-card/90 text-center"
              >
                <CardHeader className="items-center">
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 ring-1 ring-red-500/25 dark:text-red-300">
                    <AlertCircle className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <CardTitle className="font-display text-lg">
                    {weatherDict.weatherErrorTitle}
                  </CardTitle>
                  <CardDescription className="max-w-md text-sm">
                    {weatherError}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center justify-center gap-3 pb-7">
                  {lastLookup ? (
                    <Button
                      type="button"
                      onClick={() => void loadWeather(lastLookup)}
                      className="gap-2"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>{weatherDict.retry}</span>
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleFocusSearch}
                    className="gap-2"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>{weatherDict.searchLocationCta}</span>
                  </Button>
                </CardContent>
              </Card>
            ) : weatherData ? (
              <WeatherPanel
                data={weatherData}
                temperatureUnit={user.temperatureUnit}
                locale={activeLocale}
                dict={weatherDict}
                isFavorite={isActiveLocationFavorite}
                isTogglingFavorite={isMutatingFavorites}
                isLoading={isLoadingWeather}
                onToggleFavorite={() => void handleToggleFavorite()}
              />
            ) : (
              <EmptyWeatherState
                dict={weatherDict}
                isLocating={isLocating}
                onUseMyLocation={handleUseMyLocation}
                onFocusSearch={handleFocusSearch}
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

      {undoFavorite ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 flex max-w-sm items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm text-card-foreground shadow-lg"
        >
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">
              {weatherDict.favoriteRemovedToast}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {formatLocationLabel(undoFavorite.favorite.location)}
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void handleUndoRemoveFavorite()}
            disabled={isRestoringFavorite || isMutatingFavorites}
            className="h-8 shrink-0 gap-1.5 px-2.5 text-xs"
          >
            {isRestoringFavorite ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{weatherDict.undo}</span>
          </Button>
          <button
            type="button"
            onClick={() => {
              clearUndoTimer();
              setUndoFavorite(null);
            }}
            aria-label={weatherDict.dismiss}
            title={weatherDict.dismiss}
            className="inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
