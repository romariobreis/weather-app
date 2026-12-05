'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Info, Loader2, LogIn } from 'lucide-react';
import { GoogleOAuthButton } from '@/components/auth/google-oauth-button';
import { PasswordInput } from '@/components/auth/password-input';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { loginUser } from '@/lib/auth-client';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { isValidEmailFormat } from '@/lib/password-rules';
import { cn } from '@/lib/utils';

interface LoginFormProps {
  dict: AuthDictionary;
  initialError?: string | null;
  initialSessionExpired?: boolean;
}

export function LoginForm({
  dict,
  initialError = null,
  initialSessionExpired = false,
}: LoginFormProps) {
  const router = useRouter();
  const emailRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [rememberMe, setRememberMe] = React.useState(false);
  const [error, setError] = React.useState<string | null>(initialError);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isGoogleRedirecting, setIsGoogleRedirecting] = React.useState(false);
  const [emailTouched, setEmailTouched] = React.useState(false);
  const [passwordTouched, setPasswordTouched] = React.useState(false);
  const [hasSubmitted, setHasSubmitted] = React.useState(false);

  function getEmailError(value: string): string | null {
    if (value.trim().length === 0) {
      return dict.validation.emailRequired;
    }
    if (!isValidEmailFormat(value)) {
      return dict.validation.emailInvalid;
    }
    return null;
  }

  function getPasswordError(value: string): string | null {
    if (value.length === 0) {
      return dict.validation.passwordRequired;
    }
    return null;
  }

  const emailError =
    emailTouched || hasSubmitted ? getEmailError(email) : null;
  const passwordError =
    passwordTouched || hasSubmitted ? getPasswordError(password) : null;

  function handleEmailChange(event: React.ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
    if (error) {
      setError(null);
    }
  }

  function handlePasswordChange(event: React.ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value);
    if (error) {
      setError(null);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isGoogleRedirecting) {
      return;
    }

    setHasSubmitted(true);
    const nextEmailError = getEmailError(email);
    const nextPasswordError = getPasswordError(password);

    if (nextEmailError) {
      emailRef.current?.focus();
      return;
    }

    if (nextPasswordError) {
      passwordRef.current?.focus();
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
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="space-y-1.5">
        <h1 className="font-display text-2xl font-semibold leading-none tracking-tight text-card-foreground">
          {dict.login.title}
        </h1>
        <CardDescription>{dict.login.subtitle}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive dark:text-rose-200"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-destructive dark:text-rose-300"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {initialSessionExpired && !error && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-primary/35 bg-primary/10 p-3 text-sm text-foreground"
            >
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{dict.login.sessionExpiredNotice}</span>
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
              ref={emailRef}
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder={dict.login.emailPlaceholder}
              value={email}
              onChange={handleEmailChange}
              onBlur={() => setEmailTouched(true)}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'login-email-error' : undefined}
              className={cn(
                'h-11 text-base sm:h-10 sm:text-sm',
                emailError && 'border-destructive focus-visible:ring-destructive',
              )}
            />
            {emailError && (
              <p
                id="login-email-error"
                className="text-xs font-medium text-destructive dark:text-rose-300"
              >
                {emailError}
              </p>
            )}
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
                className="inline-flex min-h-11 items-center rounded-sm text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:min-h-0"
              >
                {dict.login.forgotPassword}
              </Link>
            </div>
            <PasswordInput
              ref={passwordRef}
              id="login-password"
              name="password"
              autoComplete="current-password"
              required
              placeholder={dict.login.passwordPlaceholder}
              value={password}
              onChange={handlePasswordChange}
              onBlur={() => setPasswordTouched(true)}
              showLabel={dict.showPassword}
              hideLabel={dict.hidePassword}
              hasError={Boolean(passwordError)}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={
                passwordError ? 'login-password-error' : undefined
              }
            />
            {passwordError && (
              <p
                id="login-password-error"
                className="text-xs font-medium text-destructive dark:text-rose-300"
              >
                {passwordError}
              </p>
            )}
          </div>

          <div className="flex items-start gap-3 pt-1">
            <input
              id="login-remember-me"
              name="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-border bg-background accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            />
            <label
              htmlFor="login-remember-me"
              className="cursor-pointer space-y-0.5"
            >
              <span className="block text-sm font-medium text-foreground">
                {dict.login.rememberMeLabel}
              </span>
              <span className="block text-xs text-muted-foreground">
                {dict.login.rememberMeHint}
              </span>
            </label>
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={isSubmitting || isGoogleRedirecting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            )}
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

        <GoogleOAuthButton
          label={dict.login.continueWithGoogle}
          redirectingLabel={dict.redirectingToGoogle}
          rememberMe={rememberMe}
          disabled={isSubmitting}
          isRedirecting={isGoogleRedirecting}
          onRedirectStart={() => setIsGoogleRedirecting(true)}
        />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {dict.login.noAccount}{' '}
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:min-h-0"
          >
            {dict.login.createAccountLink}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
