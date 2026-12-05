'use client';

import { CloudSun, LocateFixed, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { WeatherDictionary } from '@/lib/i18n/weather-dictionaries';

type ExtendedWeatherDictionary = WeatherDictionary & {
  searchLocationCta?: string;
};

interface EmptyWeatherStateProps {
  dict: WeatherDictionary;
  isLocating: boolean;
  onUseMyLocation: () => void;
  onFocusSearch?: () => void;
}

export function EmptyWeatherState({
  dict,
  isLocating,
  onUseMyLocation,
  onFocusSearch,
}: EmptyWeatherStateProps) {
  const extendedDict = dict as ExtendedWeatherDictionary;

  return (
    <Card className="border-dashed border-border/80 bg-card/75">
      <CardHeader className="items-center text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/30">
          <CloudSun className="h-7 w-7" aria-hidden="true" />
        </div>
        <CardTitle className="font-display text-xl">
          {dict.emptyTitle}
        </CardTitle>
        <CardDescription className="max-w-lg text-sm">
          {dict.emptyDescription}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 pb-8 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            onClick={onUseMyLocation}
            disabled={isLocating}
            className="gap-2"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
            <span>{isLocating ? dict.locating : dict.useMyLocation}</span>
          </Button>
          {onFocusSearch ? (
            <Button
              type="button"
              variant="outline"
              onClick={onFocusSearch}
              className="gap-2"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{extendedDict.searchLocationCta ?? 'Buscar um local'}</span>
            </Button>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">{dict.emptyHint}</p>
      </CardContent>
    </Card>
  );
}
