'use client';

import * as React from 'react';
import {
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
  isLoading?: boolean;
  onToggleFavorite: () => void;
}

function capitalize(text: string): string {
  if (!text) {
    return '';
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatLocalClock(
  observedAt: string,
  timezoneOffsetSeconds: number,
): string | null {
  const utcMs = Date.parse(observedAt);
  if (Number.isNaN(utcMs)) {
    return null;
  }
  const shifted = new Date(utcMs + timezoneOffsetSeconds * 1000);
  const hours = String(shifted.getUTCHours()).padStart(2, '0');
  const minutes = String(shifted.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function WeatherPanel({
  data,
  temperatureUnit,
  locale,
  dict,
  isFavorite,
  isTogglingFavorite,
  isLoading = false,
  onToggleFavorite,
}: WeatherPanelProps) {
  const { location, currentWeather, forecast } = data;
  const forecastDays = React.useMemo(
    () => groupForecastByDay(forecast, locale),
    [forecast, locale],
  );
  const [selectedDayKey, setSelectedDayKey] = React.useState<string | null>(
    forecastDays[0]?.dateKey ?? null,
  );
  const tabsId = React.useId();
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  React.useEffect(() => {
    setSelectedDayKey(forecastDays[0]?.dateKey ?? null);
  }, [location.id, forecastDays]);

  const activeDay =
    forecastDays.find((day) => day.dateKey === selectedDayKey) ??
    forecastDays[0] ??
    null;

  const localClock = React.useMemo(
    () =>
      formatLocalClock(
        currentWeather.observedAt,
        currentWeather.timezoneOffsetSeconds,
      ),
    [currentWeather.observedAt, currentWeather.timezoneOffsetSeconds],
  );

  const panelId = `${tabsId}-panel`;
  const activeTabId = activeDay
    ? `${tabsId}-tab-${activeDay.dateKey}`
    : undefined;

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (forecastDays.length === 0) {
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % forecastDays.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + forecastDays.length) % forecastDays.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = forecastDays.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextDay = forecastDays[nextIndex];
      if (nextDay) {
        setSelectedDayKey(nextDay.dateKey);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <div
      aria-busy={isLoading}
      className={cn(
        'space-y-6 transition-opacity duration-200',
        isLoading && 'pointer-events-none opacity-60',
      )}
    >
      <Card className="overflow-hidden border-border/80 bg-card/90">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                <CardTitle className="font-display text-xl sm:text-2xl">
                  {formatLocationLabel(location)}
                </CardTitle>
              </div>
              <CardDescription className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm">
                <span>{dict.currentWeatherTitle}</span>
                {localClock ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <time
                      dateTime={currentWeather.observedAt}
                      className="font-mono tabular-nums text-foreground/80"
                    >
                      {localClock}
                    </time>
                  </>
                ) : null}
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {location.latKey.toFixed(2)}, {location.lonKey.toFixed(2)}
                </span>
              </CardDescription>
            </div>
            <div className="flex items-center">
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
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-700/90 ring-1 ring-slate-800/15 dark:bg-primary/15 dark:ring-primary/20">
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
                <p className="metric-nums text-5xl font-bold text-foreground">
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

            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border/70 bg-border/60 sm:grid-cols-3">
              <div className="bg-card/95 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.feelsLike}</span>
                </p>
                <p className="metric-nums mt-1 text-sm font-semibold text-foreground">
                  {formatTemperature(
                    currentWeather.feelsLikeC,
                    temperatureUnit,
                  )}
                </p>
              </div>

              <div className="bg-card/95 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.humidity}</span>
                </p>
                <p className="metric-nums mt-1 text-sm font-semibold text-foreground">
                  {currentWeather.humidity}%
                </p>
              </div>

              <div className="bg-card/95 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.wind}</span>
                </p>
                <p className="metric-nums mt-1 text-sm font-semibold text-foreground">
                  {formatWindSpeedKmh(currentWeather.windSpeedMs)}
                </p>
              </div>

              <div className="bg-card/95 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.minMax}</span>
                </p>
                <p className="metric-nums mt-1 text-sm font-semibold text-foreground">
                  {formatTemperature(currentWeather.tempMinC, temperatureUnit)}{' '}
                  /{' '}
                  {formatTemperature(currentWeather.tempMaxC, temperatureUnit)}
                </p>
              </div>

              <div className="bg-card/95 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.pressure}</span>
                </p>
                <p className="metric-nums mt-1 text-sm font-semibold text-foreground">
                  {currentWeather.pressure} hPa
                </p>
              </div>

              <div className="bg-card/95 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.clouds}</span>
                </p>
                <p className="metric-nums mt-1 text-sm font-semibold text-foreground">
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
            <CardTitle className="font-display text-lg">
              {dict.forecastTitle}
            </CardTitle>
            <CardDescription>{dict.forecastSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div
              role="tablist"
              aria-label={dict.forecastTitle}
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5"
            >
              {forecastDays.map((day, index) => {
                const isSelected = activeDay?.dateKey === day.dateKey;
                const tabId = `${tabsId}-tab-${day.dateKey}`;
                return (
                  <button
                    key={day.dateKey}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={tabId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={panelId}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setSelectedDayKey(day.dateKey)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={cn(
                      'flex min-w-0 flex-col items-start gap-2.5 overflow-hidden rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                      isSelected
                        ? 'border-primary bg-primary/10'
                        : 'border-border/70 bg-secondary/35 hover:border-primary/50 hover:bg-secondary/60',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold capitalize text-foreground">
                        {day.dayLabel}
                      </p>
                      <p className="truncate text-xs tabular-nums text-muted-foreground">
                        {day.shortDateLabel}
                      </p>
                    </div>

                    <div className="flex w-full min-w-0 items-center gap-2.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-700/90 ring-1 ring-slate-800/15 dark:bg-primary/15 dark:ring-primary/20">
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
                        <span className="metric-nums whitespace-nowrap text-base font-bold text-foreground">
                          {formatTemperature(day.maxTempC, temperatureUnit)}
                        </span>
                        <span className="metric-nums whitespace-nowrap text-xs text-muted-foreground">
                          {formatTemperature(day.minTempC, temperatureUnit)}
                        </span>
                      </div>
                    </div>

                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      {capitalize(day.conditionDescription)}
                    </p>

                    <div
                      className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground"
                      title={dict.precipitation}
                    >
                      <Umbrella
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="sr-only">{dict.precipitation}: </span>
                      <span>{Math.round(day.maxPop * 100)}%</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeDay ? (
              <div
                id={panelId}
                role="tabpanel"
                aria-labelledby={activeTabId}
                className="space-y-3 border-t border-border/60 pt-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {dict.intervalsTitle} ·{' '}
                    <span className="capitalize">{activeDay.dayLabel}</span> (
                    <span className="tabular-nums">
                      {activeDay.shortDateLabel}
                    </span>
                    )
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border/70 bg-border/60 sm:grid-cols-2 xl:grid-cols-4">
                  {activeDay.intervals.map((interval) => (
                    <div
                      key={interval.timestamp}
                      className="flex min-w-0 flex-col gap-2.5 bg-card/95 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold tabular-nums text-foreground">
                          {interval.localTimeLabel}
                        </span>
                        <span className="metric-nums text-sm font-bold text-foreground">
                          {formatTemperature(
                            interval.temperatureC,
                            temperatureUnit,
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700/90 ring-1 ring-slate-800/15 dark:bg-primary/15 dark:ring-primary/20">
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
                      <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1 border-t border-border/60 pt-2 text-xs font-medium tabular-nums text-muted-foreground">
                        <span
                          className="inline-flex shrink-0 items-center gap-1"
                          title={dict.precipitation}
                        >
                          <Umbrella
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="sr-only">
                            {dict.precipitation}:{' '}
                          </span>
                          {Math.round(interval.pop * 100)}%
                        </span>
                        <span
                          className="inline-flex shrink-0 items-center gap-1"
                          title={dict.humidity}
                        >
                          <Droplets
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="sr-only">{dict.humidity}: </span>
                          {interval.humidity}%
                        </span>
                        <span
                          className="inline-flex shrink-0 items-center gap-1"
                          title={dict.wind}
                        >
                          <Wind
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="sr-only">{dict.wind}: </span>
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
