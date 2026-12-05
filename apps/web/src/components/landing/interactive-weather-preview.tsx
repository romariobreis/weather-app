'use client';

import { useId, useState, type KeyboardEvent } from 'react';
import {
  Cloud,
  CloudRain,
  CloudSun,
  MapPin,
  Star,
  Sun,
  Umbrella,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type PreviewConditionKind = 'partly-cloudy' | 'clear' | 'rain' | 'cloudy';

export interface PreviewHourlyPoint {
  time: string;
  tempC: number;
  pop: number;
  condition: PreviewConditionKind;
}

export interface PreviewDailyPoint {
  day: string;
  highC: number;
  lowC: number;
  condition: PreviewConditionKind;
  conditionLabel: string;
}

export interface PreviewLocationSample {
  id: string;
  label: string;
  coordinates: string;
  isPrimary: boolean;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  condition: PreviewConditionKind;
  conditionLabel: string;
  hourly: PreviewHourlyPoint[];
  forecast: PreviewDailyPoint[];
}

export interface InteractiveWeatherPreviewProps {
  interactiveBadge: string;
  primaryLabel: string;
  hourlyTitle: string;
  dailyTitle: string;
  unitToggleAria: string;
  locationTabsAria: string;
  feelsLikeLabel: string;
  humidityLabel: string;
  windLabel: string;
  locations: PreviewLocationSample[];
}

type TemperatureUnit = 'C' | 'F';

function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

function formatWind(windKmh: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    return `${Math.round(windKmh * 0.621371)} mph`;
  }
  return `${Math.round(windKmh)} km/h`;
}

function ConditionIcon({
  condition,
  className,
}: {
  condition: PreviewConditionKind;
  className?: string;
}) {
  switch (condition) {
    case 'clear':
      return (
        <Sun
          aria-hidden="true"
          className={cn('text-amber-600 dark:text-amber-400', className)}
        />
      );
    case 'partly-cloudy':
      return (
        <CloudSun
          aria-hidden="true"
          className={cn('text-amber-600 dark:text-amber-400', className)}
        />
      );
    case 'rain':
      return (
        <CloudRain
          aria-hidden="true"
          className={cn('text-sky-600 dark:text-sky-400', className)}
        />
      );
    case 'cloudy':
      return (
        <Cloud
          aria-hidden="true"
          className={cn('text-slate-600 dark:text-slate-300', className)}
        />
      );
  }
}

export function InteractiveWeatherPreview({
  interactiveBadge,
  primaryLabel,
  hourlyTitle,
  dailyTitle,
  unitToggleAria,
  locationTabsAria,
  feelsLikeLabel,
  humidityLabel,
  windLabel,
  locations,
}: InteractiveWeatherPreviewProps) {
  const baseId = useId();
  const initialLocation =
    locations.find((loc) => loc.isPrimary) ?? locations[0];
  const [selectedId, setSelectedId] = useState<string>(
    initialLocation?.id ?? '',
  );
  const [unit, setUnit] = useState<TemperatureUnit>('C');

  if (locations.length === 0) {
    return null;
  }

  const activeIndex = Math.max(
    0,
    locations.findIndex((loc) => loc.id === selectedId),
  );
  const activeLocation = locations[activeIndex] ?? locations[0];

  if (!activeLocation) {
    return null;
  }

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % locations.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + locations.length) % locations.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = locations.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextLoc = locations[nextIndex];
      if (nextLoc) {
        setSelectedId(nextLoc.id);
        const tabEl = document.getElementById(`${baseId}-tab-${nextLoc.id}`);
        tabEl?.focus();
      }
    }
  };

  const panelId = `${baseId}-panel`;
  const activeTabId = `${baseId}-tab-${activeLocation.id}`;

  return (
    <section
      aria-label={interactiveBadge}
      className="w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground"
    >
      {/* Top instrument bar: sample disclosure + unit toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400"
          />
          <span>{interactiveBadge}</span>
        </div>

        <div
          role="group"
          aria-label={unitToggleAria}
          className="inline-flex items-center rounded-full bg-muted p-0.5"
        >
          {(['C', 'F'] as const).map((option) => {
            const isPressed = unit === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isPressed}
                onClick={() => setUnit(option)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card',
                  isPressed
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                °{option}
              </button>
            );
          })}
        </div>
      </div>

      {/* FavoriteLocation selector tabs */}
      <div
        role="tablist"
        aria-label={locationTabsAria}
        className="flex flex-nowrap items-center gap-x-5 overflow-x-auto border-t border-border/70 px-4 sm:px-6"
      >
        {locations.map((loc, index) => {
          const isSelected = loc.id === activeLocation.id;
          return (
            <button
              key={loc.id}
              id={`${baseId}-tab-${loc.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelectedId(loc.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={cn(
                'relative -mb-px inline-flex shrink-0 items-center gap-1.5 border-b-2 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                isSelected
                  ? 'border-foreground text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {loc.isPrimary && (
                <Star
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400"
                />
              )}
              <span className="whitespace-nowrap">{loc.label}</span>
              {loc.isPrimary && (
                <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
                  {primaryLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active location readout */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        className="divide-y divide-border/70 border-t border-border/70"
      >
        {/* Hero temperature + condition + coordinates */}
        <div className="flex items-start justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <MapPin
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
              />
              <span className="truncate">{activeLocation.label}</span>
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {activeLocation.coordinates}
            </p>
            <p className="pt-1 text-sm font-medium text-foreground">
              {activeLocation.conditionLabel}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <ConditionIcon
              condition={activeLocation.condition}
              className="h-10 w-10 sm:h-11 sm:w-11"
            />
            <div className="font-display text-4xl font-semibold leading-none tracking-tight tabular-nums text-foreground sm:text-5xl">
              {convertTemp(activeLocation.tempC, unit)}
              <span className="ml-0.5 text-xl font-medium text-muted-foreground sm:text-2xl">
                °{unit}
              </span>
            </div>
          </div>
        </div>

        {/* 3-column metrics strip: stacked label + nowrap tabular value */}
        <div className="grid grid-cols-3 divide-x divide-border/70">
          <div className="flex flex-col gap-1 px-4 py-3.5 sm:px-6">
            <span className="text-xs text-muted-foreground">
              {feelsLikeLabel}
            </span>
            <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-foreground sm:text-base">
              {convertTemp(activeLocation.feelsLikeC, unit)}°{unit}
            </span>
          </div>

          <div className="flex flex-col gap-1 px-4 py-3.5 sm:px-6">
            <span className="text-xs text-muted-foreground">
              {humidityLabel}
            </span>
            <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-foreground sm:text-base">
              {activeLocation.humidity}%
            </span>
          </div>

          <div className="flex flex-col gap-1 px-4 py-3.5 sm:px-6">
            <span className="text-xs text-muted-foreground">{windLabel}</span>
            <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-foreground sm:text-base">
              {formatWind(activeLocation.windKmh, unit)}
            </span>
          </div>
        </div>

        {/* 3-hour Forecast strip */}
        <div className="px-4 py-4 sm:px-6">
          <p className="mb-3 text-xs font-medium text-muted-foreground">
            {hourlyTitle}
          </p>
          <div className="grid grid-cols-4 divide-x divide-border/60">
            {activeLocation.hourly.map((point) => (
              <div
                key={point.time}
                className="flex flex-col items-center gap-1.5 px-1 sm:px-2"
              >
                <span className="whitespace-nowrap font-mono text-xs tabular-nums text-muted-foreground">
                  {point.time}
                </span>
                <ConditionIcon
                  condition={point.condition}
                  className="h-4 w-4"
                />
                <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-foreground">
                  {convertTemp(point.tempC, unit)}°
                </span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] tabular-nums text-muted-foreground">
                  <Umbrella aria-hidden="true" className="h-3 w-3 shrink-0" />
                  {point.pop}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 5-day Forecast strip: aligned baselines, sr-only condition labels */}
        <div className="px-4 py-4 sm:px-6">
          <p className="mb-3 text-xs font-medium text-muted-foreground">
            {dailyTitle}
          </p>
          <div className="grid grid-cols-5 divide-x divide-border/60">
            {activeLocation.forecast.map((day) => (
              <div
                key={day.day}
                className="flex flex-col items-center gap-1.5 px-1 sm:px-2"
              >
                <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
                  {day.day}
                </span>
                <span
                  title={day.conditionLabel}
                  className="inline-flex h-5 items-center justify-center"
                >
                  <ConditionIcon condition={day.condition} className="h-4 w-4" />
                  <span className="sr-only">{day.conditionLabel}</span>
                </span>
                <div className="flex items-baseline justify-center gap-1 whitespace-nowrap text-xs tabular-nums">
                  <span className="font-semibold text-foreground">
                    {convertTemp(day.highC, unit)}°
                  </span>
                  <span className="text-muted-foreground">
                    {convertTemp(day.lowC, unit)}°
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
