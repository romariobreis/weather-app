'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { loginUser } from '@/lib/auth-client';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { isValidEmailFormat } from '@/lib/password-rules';

interface LoginFormProps {
  dict: AuthDictionary;
}

export function LoginForm({ dict }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [rememberMe, setRememberMe] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const isFormValid = isValidEmailFormat(email) && password.length > 0;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid || isSubmitting) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await loginUser({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (!result.ok) {
        if (result.status === 401) {
          setError(dict.login.invalidCredentialsError);
        } else {
          setError(dict.login.genericError);
        }
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError(dict.login.genericError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="border-border/80 bg-card/90 shadow-xl">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl">{dict.login.title}</CardTitle>
        <CardDescription>{dict.login.subtitle}</CardDescription>
      </CardHeader>

      <CardContent>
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
              htmlFor="login-email"
              className="block text-sm font-medium text-foreground"
            >
              {dict.login.emailLabel}
            </label>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder={dict.login.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-foreground"
              >
                {dict.login.passwordLabel}
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary hover:underline"
              >
                {dict.login.forgotPassword}
              </Link>
            </div>
            <Input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder={dict.login.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-border/70 bg-secondary/35 p-3">
            <label
              htmlFor="login-remember-me"
              className="flex cursor-pointer items-start gap-2.5"
            >
              <input
                id="login-remember-me"
                name="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-border bg-background text-primary focus:ring-2 focus:ring-ring"
              />
              <span className="space-y-0.5">
                <span className="block text-sm font-medium text-foreground">
                  {dict.login.rememberMeLabel}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {dict.login.rememberMeHint}
                </span>
              </span>
            </label>
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={!isFormValid || isSubmitting}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>
              {isSubmitting ? dict.login.submitting : dict.login.submit}
            </span>
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {dict.login.noAccount}{' '}
          <Link
            href="/register"
            className="font-medium text-primary hover:underline"
          >
            {dict.login.createAccountLink}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
