'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { requestPasswordReset } from '@/lib/auth-client';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { isValidEmailFormat } from '@/lib/password-rules';
import { cn } from '@/lib/utils';

interface ForgotPasswordFormProps {
  dict: AuthDictionary;
}

export function ForgotPasswordForm({ dict }: ForgotPasswordFormProps) {
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const isFormValid = isValidEmailFormat(email);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid || isSubmitting) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await requestPasswordReset({ email: email.trim() });

      if (!result.ok) {
        setError(dict.forgotPassword.genericError);
        return;
      }

      setSubmitted(true);
    } catch {
      setError(dict.forgotPassword.genericError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="border-border/80 bg-card/90 shadow-xl">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl">{dict.forgotPassword.title}</CardTitle>
        <CardDescription>{dict.forgotPassword.subtitle}</CardDescription>
      </CardHeader>

      <CardContent>
        {submitted ? (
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
                  {dict.forgotPassword.successTitle}
                </p>
                <p className="text-muted-foreground">
                  {dict.forgotPassword.successDescription}
                </p>
              </div>
            </div>

            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'w-full',
              )}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{dict.forgotPassword.backToLogin}</span>
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="forgot-password-email"
                  className="block text-sm font-medium text-foreground"
                >
                  {dict.forgotPassword.emailLabel}
                </label>
                <Input
                  id="forgot-password-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder={dict.forgotPassword.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={!isFormValid || isSubmitting}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? dict.forgotPassword.submitting
                    : dict.forgotPassword.submit}
                </span>
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.forgotPassword.backToLogin}</span>
              </Link>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
