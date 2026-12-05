'use client';

import * as React from 'react';
import { Loader2, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { WeatherDictionary } from '@/lib/i18n/weather-dictionaries';
import {
  formatLocationLabel,
  type LocationSuggestion,
  searchLocations,
} from '@/lib/weather-client';
import { cn } from '@/lib/utils';

type ExtendedWeatherDictionary = WeatherDictionary & {
  clearSearch?: string;
  searchShortcutHint?: string;
  resultsCountLabel?: string;
};

interface LocationSearchBarProps {
  dict: WeatherDictionary;
  isLocating: boolean;
  isLoadingWeather: boolean;
  onSelectSuggestion: (suggestion: LocationSuggestion) => void;
  onUseMyLocation: () => void;
  onSessionExpired: () => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export function LocationSearchBar({
  dict,
  isLocating,
  isLoadingWeather,
  onSelectSuggestion,
  onUseMyLocation,
  onSessionExpired,
  inputRef,
}: LocationSearchBarProps) {
  const extendedDict = dict as ExtendedWeatherDictionary;
  const baseId = React.useId();
  const listboxId = `${baseId}-listbox`;
  const [query, setQuery] = React.useState('');
  const [suggestions, setSuggestions] = React.useState<LocationSuggestion[]>(
    [],
  );
  const [isOpen, setIsOpen] = React.useState(false);
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchError, setSearchError] = React.useState<string | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const internalInputRef = React.useRef<HTMLInputElement | null>(null);
  const resolvedInputRef = inputRef ?? internalInputRef;

  React.useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  React.useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if (
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      const active = document.activeElement;
      if (active instanceof HTMLElement) {
        const tagName = active.tagName;
        if (
          tagName === 'INPUT' ||
          tagName === 'TEXTAREA' ||
          tagName === 'SELECT' ||
          active.isContentEditable
        ) {
          return;
        }
      }

      event.preventDefault();
      resolvedInputRef.current?.focus();
    }

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [resolvedInputRef]);

  React.useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSearchError(null);
      setIsSearching(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const result = await searchLocations(trimmed, controller.signal);
        if (controller.signal.aborted) {
          return;
        }
        if (!result.ok || !result.data) {
          if (result.status === 401) {
            onSessionExpired();
            return;
          }
          setSuggestions([]);
          setSearchError(dict.searchError);
          setIsOpen(true);
          return;
        }

        setSuggestions(result.data.locations);
        setActiveIndex(result.data.locations.length > 0 ? 0 : -1);
        setIsOpen(true);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setSuggestions([]);
        setSearchError(dict.searchError);
        setIsOpen(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, dict.searchError, onSessionExpired]);

  function handleSelect(suggestion: LocationSuggestion) {
    setQuery(formatLocationLabel(suggestion));
    setIsOpen(false);
    setSuggestions([]);
    setActiveIndex(-1);
    onSelectSuggestion(suggestion);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen) {
      return;
    }

    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (suggestions.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + suggestions.length) % suggestions.length,
      );
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      const selected = suggestions[activeIndex];
      if (selected) {
        handleSelect(selected);
      }
    }
  }

  const showDropdown = isOpen;
  const activeOptionId =
    showDropdown && activeIndex >= 0 && activeIndex < suggestions.length
      ? `${baseId}-option-${activeIndex}`
      : undefined;

  const statusMessage = React.useMemo(() => {
    if (isSearching) {
      return dict.searching;
    }
    if (searchError) {
      return searchError;
    }
    if (!showDropdown || query.trim().length < 2) {
      return '';
    }
    if (suggestions.length === 0) {
      return dict.noResults;
    }
    const label = extendedDict.resultsCountLabel;
    if (label) {
      return label.includes('{count}')
        ? label.replace('{count}', String(suggestions.length))
        : `${suggestions.length} ${label}`;
    }
    return `${suggestions.length} results`;
  }, [
    isSearching,
    searchError,
    showDropdown,
    query,
    suggestions.length,
    dict.searching,
    dict.noResults,
    extendedDict.resultsCountLabel,
  ]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div ref={containerRef} className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          ref={resolvedInputRef}
          type="text"
          role="combobox"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            if (event.target.value.trim().length >= 2) {
              setIsOpen(true);
            } else {
              setIsOpen(false);
            }
          }}
          onFocus={() => {
            if (
              query.trim().length >= 2 &&
              (suggestions.length > 0 || searchError !== null)
            ) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={dict.searchPlaceholder}
          aria-label={dict.searchAriaLabel}
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-keyshortcuts="/"
          className="h-11 pl-10 pr-10"
        />
        {isSearching ? (
          <Loader2
            className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground"
            aria-hidden="true"
          />
        ) : query.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              setSearchError(null);
              setActiveIndex(-1);
              setIsOpen(false);
              resolvedInputRef.current?.focus();
            }}
            aria-label={extendedDict.clearSearch ?? 'Clear search'}
            className="absolute right-1.5 top-1/2 inline-flex min-h-8 min-w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            title={extendedDict.searchShortcutHint}
            className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground sm:inline-flex"
          >
            /
          </kbd>
        )}

        <div role="status" aria-live="polite" className="sr-only">
          {statusMessage}
        </div>

        {showDropdown ? (
          <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-border bg-card shadow-lg">
            {isSearching ? (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{dict.searching}</span>
              </div>
            ) : searchError ? (
              <div className="px-4 py-3 text-sm text-red-500 dark:text-red-300">
                {searchError}
              </div>
            ) : suggestions.length === 0 ? (
              <div className="px-4 py-3 text-sm text-muted-foreground">
                {dict.noResults}
              </div>
            ) : (
              <ul
                id={listboxId}
                role="listbox"
                aria-label={dict.searchAriaLabel}
                className="divide-y divide-border/60"
              >
                {suggestions.map((suggestion, index) => {
                  const optionId = `${baseId}-option-${index}`;
                  const isActive = index === activeIndex;

                  return (
                    <li
                      key={`${suggestion.lat}:${suggestion.lon}:${index}`}
                      id={optionId}
                      role="option"
                      aria-selected={isActive}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        handleSelect(suggestion);
                      }}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={cn(
                        'flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors',
                        isActive
                          ? 'bg-primary/15 text-foreground'
                          : 'text-foreground hover:bg-secondary/70',
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <MapPin
                          className="h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="font-medium">
                          {formatLocationLabel(suggestion)}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                        {suggestion.latKey.toFixed(2)},{' '}
                        {suggestion.lonKey.toFixed(2)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : null}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onUseMyLocation}
        disabled={isLocating || isLoadingWeather}
        className="h-11 shrink-0 gap-2"
      >
        {isLocating ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <LocateFixed className="h-4 w-4 text-primary" aria-hidden="true" />
        )}
        <span>{isLocating ? dict.locating : dict.useMyLocation}</span>
      </Button>
    </div>
  );
}
