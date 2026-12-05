'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LogIn,
} from 'lucide-react';
import { PasswordChecklist } from '@/components/auth/password-checklist';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { resetPassword } from '@/lib/auth-client';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { evaluatePasswordStrength } from '@/lib/password-rules';
import { cn } from '@/lib/utils';

interface ResetPasswordFormProps {
  dict: AuthDictionary;
  token: string | null;
}

export function ResetPasswordForm({ dict, token }: ResetPasswordFormProps) {
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [tokenInvalid, setTokenInvalid] = React.useState(false);
  const [succeeded, setSucceeded] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const normalizedToken = token?.trim() ?? '';
  const hasToken = normalizedToken.length > 0;
  const passwordChecks = evaluatePasswordStrength(password);
  const isFormValid = hasToken && passwordChecks.isValid;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid || isSubmitting) {
      return;
    }

    setError(null);
    setTokenInvalid(false);
    setIsSubmitting(true);

    try {
      const result = await resetPassword({
        token: normalizedToken,
        password,
      });

      if (!result.ok) {
        if (result.status === 400) {
          setError(dict.resetPassword.invalidOrExpiredError);
          setTokenInvalid(true);
        } else {
          setError(dict.resetPassword.genericError);
        }
        return;
      }

      setSucceeded(true);
    } catch {
      setError(dict.resetPassword.genericError);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!hasToken) {
    return (
      <Card className="border-border/80 bg-card/90 shadow-xl">
        <CardHeader className="space-y-1.5">
          <CardTitle className="text-2xl">
            {dict.resetPassword.missingTokenTitle}
          </CardTitle>
          <CardDescription>
            {dict.resetPassword.missingTokenDescription}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
              aria-hidden="true"
            />
            <span>{dict.resetPassword.missingTokenDescription}</span>
          </div>

          <Link
            href="/forgot-password"
            className={cn(buttonVariants({ size: 'lg' }), 'w-full')}
          >
            <span>{dict.resetPassword.requestNewLink}</span>
          </Link>

          <p className="text-center text-sm text-muted-foreground">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.resetPassword.backToLogin}</span>
            </Link>
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/80 bg-card/90 shadow-xl">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl">{dict.resetPassword.title}</CardTitle>
        <CardDescription>{dict.resetPassword.subtitle}</CardDescription>
      </CardHeader>

      <CardContent>
        {succeeded ? (
          <div className="space-y-5">
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium text-foreground">
                  {dict.resetPassword.successTitle}
                </p>
                <p className="text-muted-foreground">
                  {dict.resetPassword.successDescription}
                </p>
              </div>
            </div>

            <Link
              href="/login"
              className={cn(buttonVariants({ size: 'lg' }), 'w-full')}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{dict.resetPassword.goToLogin}</span>
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="space-y-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                      aria-hidden="true"
                    />
                    <span>{error}</span>
                  </div>
                  {tokenInvalid && (
                    <div className="pl-6">
                      <Link
                        href="/forgot-password"
                        className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                      >
                        {dict.resetPassword.requestNewLink}
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="reset-password-new"
                  className="block text-sm font-medium text-foreground"
                >
                  {dict.resetPassword.passwordLabel}
                </label>
                <Input
                  id="reset-password-new"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  placeholder={dict.resetPassword.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <PasswordChecklist
                checks={passwordChecks}
                hasInput={password.length > 0}
                labels={dict.passwordChecklist}
              />

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={!isFormValid || isSubmitting}
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? dict.resetPassword.submitting
                    : dict.resetPassword.submit}
                </span>
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.resetPassword.backToLogin}</span>
              </Link>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
