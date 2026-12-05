'use client';

import { CheckCircle2, Circle } from 'lucide-react';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import {
  evaluatePasswordStrength,
  type PasswordCheckResult,
} from '@/lib/password-rules';
import { cn } from '@/lib/utils';

export interface PasswordChecklistProps {
  password?: string;
  checks?: PasswordCheckResult;
  hasInput?: boolean;
  labels: AuthDictionary['passwordChecklist'] & {
    metSr?: string;
    unmetSr?: string;
  };
  id?: string;
}

export function PasswordChecklist({
  password = '',
  checks: providedChecks,
  hasInput: providedHasInput,
  labels,
  id,
}: PasswordChecklistProps) {
  const checks = providedChecks ?? evaluatePasswordStrength(password);
  const hasInput = providedHasInput ?? password.length > 0;
  const metSr = labels.metSr ?? 'Requirement met:';
  const unmetSr = labels.unmetSr ?? 'Requirement not met:';

  const items = [
    { key: 'minLength', label: labels.minLength, met: checks.minLength },
    { key: 'uppercase', label: labels.uppercase, met: checks.uppercase },
    { key: 'number', label: labels.number, met: checks.number },
    { key: 'specialChar', label: labels.specialChar, met: checks.specialChar },
  ] as const;

  const strengthLabel = labels.strengthLabels[checks.passedCount];

  const barColor =
    checks.passedCount === 4
      ? 'bg-emerald-600 dark:bg-emerald-400'
      : checks.passedCount === 3
        ? 'bg-sky-600 dark:bg-sky-400'
        : checks.passedCount === 2
          ? 'bg-amber-500 dark:bg-amber-400'
          : 'bg-rose-600 dark:bg-rose-500';

  const strengthTextColor =
    checks.passedCount === 4
      ? 'text-emerald-700 dark:text-emerald-400'
      : checks.passedCount === 3
        ? 'text-sky-700 dark:text-sky-400'
        : checks.passedCount === 2
          ? 'text-amber-700 dark:text-amber-300'
          : 'text-rose-700 dark:text-rose-400';

  return (
    <div id={id} className="space-y-3 border-t border-border/70 pt-3.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">{labels.title}</span>
        <span
          aria-live="polite"
          aria-atomic="true"
          className={cn(
            'font-medium',
            hasInput ? strengthTextColor : 'sr-only',
          )}
        >
          {hasInput ? strengthLabel : ''}
        </span>
      </div>

      {/* 4-segment visual strength meter */}
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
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

      <ul className="space-y-1.5 text-xs">
        {items.map((item) => (
          <li
            key={item.key}
            className={cn(
              'flex items-center gap-2 transition-colors',
              item.met
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-muted-foreground',
            )}
          >
            {item.met ? (
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Circle
                className="h-3.5 w-3.5 shrink-0 opacity-60"
                aria-hidden="true"
              />
            )}
            <span className="sr-only">{item.met ? metSr : unmetSr} </span>
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
