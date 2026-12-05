'use client';

import * as React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Cloud,
  Droplets,
  Gauge,
  Loader2,
  MapPin,
  Star,
  Thermometer,
  Umbrella,
  Wind,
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
import type { Locale } from '@/lib/i18n/constants';
import type { WeatherDictionary } from '@/lib/i18n/weather-dictionaries';
import type { TemperatureUnit } from '@/lib/preferences';
import {
  formatLocationLabel,
  formatTemperature,
  formatWindSpeedKmh,
  groupForecastByDay,
  type WeatherLookupResponse,
} from '@/lib/weather-client';
import { cn } from '@/lib/utils';

interface WeatherPanelProps {
  data: WeatherLookupResponse;
  temperatureUnit: TemperatureUnit;
  locale: Locale;
  dict: WeatherDictionary;
  isFavorite: boolean;
  isTogglingFavorite: boolean;
  onToggleFavorite: () => void;
}

function capitalize(text: string): string {
  if (!text) {
    return '';
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function WeatherPanel({
  data,
  temperatureUnit,
  locale,
  dict,
  isFavorite,
  isTogglingFavorite,
  onToggleFavorite,
}: WeatherPanelProps) {
  const { location, currentWeather, forecast } = data;
  const forecastDays = React.useMemo(
    () => groupForecastByDay(forecast, locale),
    [forecast, locale],
  );
  const [expandedDayKey, setExpandedDayKey] = React.useState<string | null>(
    forecastDays[0]?.dateKey ?? null,
  );

  React.useEffect(() => {
    setExpandedDayKey(forecastDays[0]?.dateKey ?? null);
  }, [location.id, forecastDays]);

  const activeDay =
    forecastDays.find((day) => day.dateKey === expandedDayKey) ?? null;

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-border/80 bg-card/90">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                <CardTitle className="text-xl sm:text-2xl">
                  {formatLocationLabel(location)}
                </CardTitle>
              </div>
              <CardDescription>{dict.currentWeatherTitle}</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-mono text-xs">
                {location.latKey.toFixed(2)}, {location.lonKey.toFixed(2)}
              </Badge>
              <Button
                type="button"
                variant={isFavorite ? 'secondary' : 'outline'}
                size="sm"
                onClick={onToggleFavorite}
                disabled={isTogglingFavorite}
                aria-pressed={isFavorite}
              >
                {isTogglingFavorite ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Star
                    className={cn(
                      'h-4 w-4',
                      isFavorite ? 'text-primary' : 'text-muted-foreground',
                    )}
                    fill={isFavorite ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                )}
                <span>
                  {isTogglingFavorite
                    ? isFavorite
                      ? dict.unpinningFavorite
                      : dict.pinningFavorite
                    : isFavorite
                      ? dict.unpinFavorite
                      : dict.pinFavorite}
                </span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/85 to-blue-600/85 shadow-sm ring-1 ring-sky-600/20 dark:from-primary/15 dark:to-primary/5 dark:shadow-none dark:ring-primary/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://openweathermap.org/img/wn/${currentWeather.conditionIcon}@2x.png`}
                  alt={currentWeather.conditionDescription}
                  width={72}
                  height={72}
                  className="h-16 w-16 drop-shadow-[0_2px_4px_rgba(15,23,42,0.35)]"
                />
              </div>
              <div>
                <p className="text-5xl font-bold tracking-tight text-foreground">
                  {formatTemperature(
                    currentWeather.temperatureC,
                    temperatureUnit,
                  )}
                </p>
                <p className="mt-1 text-base font-medium text-muted-foreground">
                  {capitalize(currentWeather.conditionDescription)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.feelsLike}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {formatTemperature(
                    currentWeather.feelsLikeC,
                    temperatureUnit,
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.humidity}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {currentWeather.humidity}%
                </p>
              </div>

              <div className="rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.wind}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {formatWindSpeedKmh(currentWeather.windSpeedMs)}
                </p>
              </div>

              <div className="rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.minMax}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {formatTemperature(currentWeather.tempMinC, temperatureUnit)}{' '}
                  /{' '}
                  {formatTemperature(currentWeather.tempMaxC, temperatureUnit)}
                </p>
              </div>

              <div className="rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.pressure}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {currentWeather.pressure} hPa
                </p>
              </div>

              <div className="rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.clouds}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {currentWeather.cloudsPercent}%
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {forecastDays.length > 0 ? (
        <Card className="border-border/80 bg-card/90">
          <CardHeader>
            <CardTitle className="text-lg">{dict.forecastTitle}</CardTitle>
            <CardDescription>{dict.forecastSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {forecastDays.map((day) => {
                const isSelected = day.dateKey === expandedDayKey;
                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    onClick={() =>
                      setExpandedDayKey(isSelected ? null : day.dateKey)
                    }
                    aria-expanded={isSelected}
                    className={cn(
                      'flex min-w-0 flex-col items-start gap-2.5 overflow-hidden rounded-xl border p-3.5 text-left transition-all',
                      isSelected
                        ? 'border-primary bg-primary/10 shadow-sm'
                        : 'border-border/70 bg-secondary/35 hover:border-primary/50 hover:bg-secondary/60',
                    )}
                  >
                    <div className="flex w-full min-w-0 items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold capitalize text-foreground">
                          {day.dayLabel}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {day.shortDateLabel}
                        </p>
                      </div>
                      {isSelected ? (
                        <ChevronUp
                          className="h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          className="h-4 w-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="flex w-full min-w-0 items-center gap-2.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/85 to-blue-600/85 shadow-sm ring-1 ring-sky-600/20 dark:from-primary/15 dark:to-primary/5 dark:shadow-none dark:ring-primary/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`https://openweathermap.org/img/wn/${day.conditionIcon}@2x.png`}
                          alt={day.conditionDescription}
                          width={40}
                          height={40}
                          className="h-10 w-10 drop-shadow-[0_1px_2px_rgba(15,23,42,0.35)]"
                        />
                      </div>
                      <div className="flex min-w-0 flex-col leading-tight">
                        <span className="whitespace-nowrap text-base font-bold text-foreground">
                          {formatTemperature(day.maxTempC, temperatureUnit)}
                        </span>
                        <span className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatTemperature(day.minTempC, temperatureUnit)}
                        </span>
                      </div>
                    </div>

                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      {capitalize(day.conditionDescription)}
                    </p>

                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Umbrella className="h-3 w-3" aria-hidden="true" />
                      <span>{Math.round(day.maxPop * 100)}%</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeDay ? (
              <div className="rounded-xl border border-border/70 bg-secondary/30 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {dict.intervalsTitle} ·{' '}
                    <span className="capitalize">{activeDay.dayLabel}</span> (
                    {activeDay.shortDateLabel})
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
                  {activeDay.intervals.map((interval) => (
                    <div
                      key={interval.timestamp}
                      className="flex min-w-0 flex-col gap-2.5 rounded-lg border border-border/70 bg-background/85 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {interval.localTimeLabel}
                        </span>
                        <span className="text-sm font-bold text-foreground">
                          {formatTemperature(
                            interval.temperatureC,
                            temperatureUnit,
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500/85 to-blue-600/85 shadow-sm ring-1 ring-sky-600/20 dark:from-primary/15 dark:to-primary/5 dark:shadow-none dark:ring-primary/20">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`https://openweathermap.org/img/wn/${interval.conditionIcon}.png`}
                            alt={interval.conditionDescription}
                            width={32}
                            height={32}
                            className="h-8 w-8 drop-shadow-[0_1px_2px_rgba(15,23,42,0.35)]"
                          />
                        </div>
                        <span className="line-clamp-2 text-muted-foreground">
                          {capitalize(interval.conditionDescription)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1 border-t border-border/60 pt-2 text-[11px] font-medium text-muted-foreground">
                        <span className="inline-flex shrink-0 items-center gap-1">
                          <Umbrella className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {Math.round(interval.pop * 100)}%
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1">
                          <Droplets className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {interval.humidity}%
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1">
                          <Wind className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {formatWindSpeedKmh(interval.windSpeedMs)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
