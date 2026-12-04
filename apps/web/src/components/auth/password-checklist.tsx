'use client';

import { CheckCircle2, Circle } from 'lucide-react';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import type { PasswordCheckResult } from '@/lib/password-rules';
import { cn } from '@/lib/utils';

interface PasswordChecklistProps {
  checks: PasswordCheckResult;
  hasInput: boolean;
  labels: AuthDictionary['passwordChecklist'];
}

export function PasswordChecklist({
  checks,
  hasInput,
  labels,
}: PasswordChecklistProps) {
  const items = [
    { key: 'minLength', label: labels.minLength, met: checks.minLength },
    { key: 'uppercase', label: labels.uppercase, met: checks.uppercase },
    { key: 'number', label: labels.number, met: checks.number },
    { key: 'specialChar', label: labels.specialChar, met: checks.specialChar },
  ] as const;

  const strengthLabel = labels.strengthLabels[checks.passedCount];
  const barColor =
    checks.passedCount === 4
      ? 'bg-emerald-400'
      : checks.passedCount === 3
        ? 'bg-sky-400'
        : checks.passedCount === 2
          ? 'bg-amber-400'
          : 'bg-rose-400';

  return (
    <div
      className="rounded-xl border border-border/80 bg-secondary/40 p-3.5"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">{labels.title}</span>
        {hasInput && (
          <span
            className={cn(
              'font-medium',
              checks.passedCount === 4
                ? 'text-emerald-400'
                : checks.passedCount >= 2
                  ? 'text-amber-300'
                  : 'text-rose-400',
            )}
          >
            {strengthLabel}
          </span>
        )}
      </div>

      {/* 4-segment visual strength meter */}
      <div className="mt-2.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={cn(
              'h-1.5 rounded-full transition-colors duration-200',
              hasInput && checks.passedCount >= segment
                ? barColor
                : 'bg-border/70',
            )}
          />
        ))}
      </div>

      <ul className="mt-3 space-y-1.5 text-xs">
        {items.map((item) => (
          <li
            key={item.key}
            className={cn(
              'flex items-center gap-2 transition-colors',
              item.met ? 'text-emerald-400' : 'text-muted-foreground',
            )}
          >
            {item.met ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
