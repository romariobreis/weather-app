'use client';

import * as React from 'react';
import { History, Loader2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SearchEntryItem } from '@/lib/history-client';
import type { Locale } from '@/lib/i18n/constants';
import type { HistoryDictionary } from '@/lib/i18n/history-dictionaries';
import { cn } from '@/lib/utils';
import { formatLocationLabel } from '@/lib/weather-client';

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
  return (
    <section
      aria-label={dict.title}
      className="rounded-2xl border border-border/70 bg-card/70 p-4 backdrop-blur-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-foreground">
            {dict.title}
          </h2>
          {entries.length > 0 ? (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {entries.length}/10
            </span>
          ) : null}
        </div>

        {entries.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearHistory}
            disabled={isClearing}
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive"
          >
            {isClearing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isClearing ? dict.clearing : dict.clearAll}</span>
          </Button>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-2 text-xs text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <div className="flex items-center gap-2 py-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
          <span>...</span>
        </div>
      ) : entries.length === 0 ? (
        <p className="text-xs text-muted-foreground">{dict.empty}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {entries.map((entry) => {
            const label = formatLocationLabel(entry.location);
            const isActive = activeLocationId === entry.location.id;
            const isDeleting = deletingEntryId === entry.id;
            const timestamp = formatSearchedAt(entry.searchedAt, locale);

            return (
              <li
                key={entry.id}
                className={cn(
                  'group flex items-center rounded-xl border text-xs transition-colors',
                  isActive
                    ? 'border-primary/50 bg-primary/10 text-foreground'
                    : 'border-border/70 bg-secondary/50 text-foreground hover:border-primary/40 hover:bg-secondary/80',
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectEntry(entry)}
                  disabled={isClearing || isDeleting}
                  className="flex items-center gap-2 py-1.5 pl-3 pr-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <span className="font-medium">{label}</span>
                  {timestamp ? (
                    <span className="hidden text-[11px] text-muted-foreground sm:inline">
                      · {timestamp}
                    </span>
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  disabled={isClearing || isDeleting}
                  aria-label={`${dict.removeAriaLabel}: ${label}`}
                  className="mr-1 flex h-6 w-6 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-background/70 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <Loader2
                      className="h-3 w-3 animate-spin"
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
      )}
    </section>
  );
}
