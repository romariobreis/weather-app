'use client';

import * as React from 'react';
import { History, Loader2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SearchEntryItem } from '@/lib/history-client';
import type { Locale } from '@/lib/i18n/constants';
import type { HistoryDictionary } from '@/lib/i18n/history-dictionaries';
import { cn } from '@/lib/utils';
import { formatLocationLabel } from '@/lib/weather-client';

type HistoryDictionaryWithFallbacks = HistoryDictionary & {
  confirmClear?: string;
  cancel?: string;
  loadingHistory?: string;
};

interface RecentSearchesPanelProps {
  entries: SearchEntryItem[];
  activeLocationId: string | null;
  locale: Locale;
  dict: HistoryDictionary;
  isLoading: boolean;
  isClearing: boolean;
  deletingEntryId: string | null;
  error: string | null;
  onSelectEntry: (entry: SearchEntryItem) => void;
  onDeleteEntry: (entryId: string) => void;
  onClearHistory: () => void;
}

function formatSearchedAt(isoDate: string, locale: Locale): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function RecentSearchesPanel({
  entries,
  activeLocationId,
  locale,
  dict,
  isLoading,
  isClearing,
  deletingEntryId,
  error,
  onSelectEntry,
  onDeleteEntry,
  onClearHistory,
}: RecentSearchesPanelProps) {
  const [isConfirmingClear, setIsConfirmingClear] = React.useState(false);

  const extendedDict: HistoryDictionaryWithFallbacks = dict;
  const confirmClearLabel =
    extendedDict.confirmClear ??
    (locale === 'en' ? 'Confirm?' : 'Confirmar?');
  const cancelLabel =
    extendedDict.cancel ?? (locale === 'en' ? 'Cancel' : 'Cancelar');
  const loadingHistoryLabel =
    extendedDict.loadingHistory ??
    (locale === 'en' ? 'Loading history...' : 'Carregando histórico...');

  React.useEffect(() => {
    if (entries.length === 0 || isClearing) {
      setIsConfirmingClear(false);
    }
  }, [entries.length, isClearing]);

  React.useEffect(() => {
    if (!isConfirmingClear) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsConfirmingClear(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConfirmingClear]);

  if (!isLoading && entries.length === 0 && !error) {
    return null;
  }

  function handleConfirmClear() {
    setIsConfirmingClear(false);
    onClearHistory();
  }

  return (
    <section
      aria-label={dict.title}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-card/90 px-3.5 py-2.5"
    >
      <div className="flex shrink-0 items-center gap-1.5">
        <History className="h-4 w-4 text-primary" aria-hidden="true" />
        <h2 className="whitespace-nowrap text-xs font-semibold text-foreground">
          {dict.title}
        </h2>
        {entries.length > 0 ? (
          <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-muted-foreground">
            {entries.length}/10
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div
          className="flex flex-1 flex-wrap items-center gap-2"
          aria-busy="true"
          aria-label={loadingHistoryLabel}
        >
          <span className="h-8 w-28 animate-pulse rounded-lg bg-secondary/70" />
          <span className="h-8 w-36 animate-pulse rounded-lg bg-secondary/70" />
          <span className="h-8 w-24 animate-pulse rounded-lg bg-secondary/70" />
          <span className="sr-only">{loadingHistoryLabel}</span>
        </div>
      ) : entries.length > 0 ? (
        <ul className="flex flex-1 flex-wrap items-center gap-1.5">
          {entries.map((entry) => {
            const label = formatLocationLabel(entry.location);
            const isActive = activeLocationId === entry.location.id;
            const isDeleting = deletingEntryId === entry.id;
            const timestamp = formatSearchedAt(entry.searchedAt, locale);

            return (
              <li
                key={entry.id}
                className={cn(
                  'group flex items-center rounded-lg border text-xs transition-colors',
                  isActive
                    ? 'border-primary/50 bg-primary/10 text-foreground'
                    : 'border-border/70 bg-secondary/50 text-foreground hover:border-primary/40 hover:bg-secondary/80',
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectEntry(entry)}
                  disabled={isClearing || isDeleting}
                  className="flex min-h-9 items-center gap-1.5 rounded-l-lg pl-2.5 pr-1.5 text-left text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8"
                >
                  <span className="font-medium">{label}</span>
                  {timestamp ? (
                    <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">
                      · {timestamp}
                    </span>
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  disabled={isClearing || isDeleting}
                  aria-label={`${dict.removeAriaLabel}: ${label}`}
                  title={`${dict.removeAriaLabel}: ${label}`}
                  className="mr-0.5 flex min-h-9 min-w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-background/70 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 sm:h-8 sm:w-8 sm:min-h-8 sm:min-w-8"
                >
                  {isDeleting ? (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {entries.length > 0 ? (
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {isConfirmingClear ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleConfirmClear}
                disabled={isClearing}
                className="min-h-9 gap-1.5 border-red-500/50 bg-red-500/10 px-2.5 text-xs text-red-700 hover:bg-red-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white sm:h-8"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{confirmClearLabel}</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsConfirmingClear(false)}
                disabled={isClearing}
                className="min-h-9 px-2.5 text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8"
              >
                {cancelLabel}
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsConfirmingClear(true)}
              disabled={isClearing}
              className="min-h-9 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-8"
            >
              {isClearing ? (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isClearing ? dict.clearing : dict.clearAll}</span>
            </Button>
          )}
        </div>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="w-full text-xs text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}
    </section>
  );
}
