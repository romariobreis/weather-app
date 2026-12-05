'use client';

import * as React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  MapPin,
  Star,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  type FavoriteLocationItem,
  MAX_FAVORITE_LOCATIONS,
} from '@/lib/favorites-client';
import type { WeatherDictionary } from '@/lib/i18n/weather-dictionaries';
import { cn } from '@/lib/utils';
import { formatLocationLabel } from '@/lib/weather-client';

interface FavoritesPanelProps {
  favorites: FavoriteLocationItem[];
  activeLocationId: string | null;
  isLoading: boolean;
  isMutating: boolean;
  dict: WeatherDictionary;
  onSelectFavorite: (favorite: FavoriteLocationItem) => void;
  onMakePrimary: (favoriteId: string) => void;
  onMoveFavorite: (favoriteId: string, direction: 'up' | 'down') => void;
  onRemoveFavorite: (locationId: string) => void;
}

export function FavoritesPanel({
  favorites,
  activeLocationId,
  isLoading,
  isMutating,
  dict,
  onSelectFavorite,
  onMakePrimary,
  onMoveFavorite,
  onRemoveFavorite,
}: FavoritesPanelProps) {
  return (
    <Card className="border-border/80 bg-card/90">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star
              className="h-4 w-4 text-primary"
              fill="currentColor"
              aria-hidden="true"
            />
            <CardTitle className="font-display text-base">
              {dict.favoritesTitle}
            </CardTitle>
          </div>
          <Badge variant="secondary" className="font-mono tabular-nums text-xs">
            {favorites.length}/{MAX_FAVORITE_LOCATIONS}
          </Badge>
        </div>
        <CardDescription className="text-xs">
          {dict.favoritesSubtitle}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
            <Loader2
              className="h-4 w-4 animate-spin text-primary"
              aria-hidden="true"
            />
            <span>{dict.loadingFavorites}</span>
          </div>
        ) : favorites.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border/70 bg-secondary/20 px-3.5 py-5 text-center text-xs leading-relaxed text-muted-foreground">
            {dict.favoritesEmpty}
          </p>
        ) : (
          <ul className="space-y-2" aria-label={dict.favoritesTitle}>
            {favorites.map((favorite, index) => {
              const isPrimary = index === 0;
              const isActive = favorite.locationId === activeLocationId;
              const label = formatLocationLabel(favorite.location);

              return (
                <li
                  key={favorite.id}
                  className={cn(
                    'rounded-xl border p-2.5 transition-colors',
                    isActive
                      ? 'border-primary/70 bg-primary/10'
                      : 'border-border/70 bg-secondary/30 hover:border-primary/40',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectFavorite(favorite)}
                      className="min-w-0 flex-1 rounded-md py-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="truncate text-sm font-medium text-foreground">
                          {label}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        {isPrimary ? (
                          <Badge
                            variant="default"
                            className="px-1.5 py-0.5 text-xs font-semibold"
                          >
                            {dict.primaryBadge}
                          </Badge>
                        ) : null}
                        <span className="font-mono tabular-nums text-xs text-muted-foreground">
                          {favorite.location.latKey.toFixed(2)},{' '}
                          {favorite.location.lonKey.toFixed(2)}
                        </span>
                      </div>
                    </button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isMutating}
                      onClick={() => onRemoveFavorite(favorite.locationId)}
                      aria-label={`${dict.removeFavorite}: ${label}`}
                      title={`${dict.removeFavorite}: ${label}`}
                      className="min-h-9 min-w-9 shrink-0 p-0 text-muted-foreground hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8 sm:w-8 sm:min-h-8 sm:min-w-8"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  {favorites.length > 1 ? (
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/50 pt-2">
                      <div>
                        {!isPrimary ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isMutating}
                            onClick={() => onMakePrimary(favorite.id)}
                            aria-label={`${dict.makePrimary}: ${label}`}
                            title={`${dict.makePrimary}: ${label}`}
                            className="min-h-9 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8"
                          >
                            <Star className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{dict.makePrimary}</span>
                          </Button>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isMutating || index === 0}
                          onClick={() => onMoveFavorite(favorite.id, 'up')}
                          aria-label={`${dict.moveUp}: ${label}`}
                          title={`${dict.moveUp}: ${label}`}
                          className="min-h-9 min-w-9 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8 sm:w-8 sm:min-h-8 sm:min-w-8"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            isMutating || index === favorites.length - 1
                          }
                          onClick={() => onMoveFavorite(favorite.id, 'down')}
                          aria-label={`${dict.moveDown}: ${label}`}
                          title={`${dict.moveDown}: ${label}`}
                          className="min-h-9 min-w-9 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8 sm:w-8 sm:min-h-8 sm:min-w-8"
                        >
                          <ArrowDown
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
