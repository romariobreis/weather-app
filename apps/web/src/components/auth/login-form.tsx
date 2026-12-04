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
  initialError?: string | null;
}

export function LoginForm({ dict, initialError = null }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [rememberMe, setRememberMe] = React.useState(false);
  const [error, setError] = React.useState<string | null>(initialError);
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

  function handleGoogleSignIn() {
    window.location.assign(
      `/api/auth/google?rememberMe=${rememberMe ? 'true' : 'false'}`,
    );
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

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border/80" />
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            {dict.login.orContinueWith}
          </span>
          <div className="h-px flex-1 bg-border/80" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
          onClick={handleGoogleSignIn}
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.29a12 12 0 0 0 0 10.78l4-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1c.94-2.84 3.59-4.95 6.71-4.95Z"
            />
          </svg>
          <span>{dict.login.continueWithGoogle}</span>
        </Button>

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
