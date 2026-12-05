'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, UserPlus } from 'lucide-react';
import { GoogleOAuthButton } from '@/components/auth/google-oauth-button';
import { PasswordChecklist } from '@/components/auth/password-checklist';
import { PasswordInput } from '@/components/auth/password-input';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { registerUser } from '@/lib/auth-client';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import {
  evaluatePasswordStrength,
  isValidEmailFormat,
} from '@/lib/password-rules';
import { cn } from '@/lib/utils';

interface RegisterFormProps {
  dict: AuthDictionary;
}

export function RegisterForm({ dict }: RegisterFormProps) {
  const router = useRouter();
  const nameRef = React.useRef<HTMLInputElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);

  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [touched, setTouched] = React.useState({
    name: false,
    email: false,
    password: false,
  });
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isGoogleRedirecting, setIsGoogleRedirecting] = React.useState(false);

  const passwordChecks = evaluatePasswordStrength(password);

  function validateName(value: string): string | null {
    if (!value.trim()) {
      return dict.validation.nameRequired;
    }
    return null;
  }

  function validateEmail(value: string): string | null {
    if (!value.trim()) {
      return dict.validation.emailRequired;
    }
    if (!isValidEmailFormat(value)) {
      return dict.validation.emailInvalid;
    }
    return null;
  }

  function validatePassword(value: string): string | null {
    if (!value) {
      return dict.validation.passwordRequired;
    }
    if (!evaluatePasswordStrength(value).isValid) {
      return dict.validation.passwordRequirements;
    }
    return null;
  }

  const nameError = touched.name ? validateName(name) : null;
  const emailError = touched.email ? validateEmail(email) : null;
  const passwordError = touched.password ? validatePassword(password) : null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isGoogleRedirecting) {
      return;
    }

    const nextNameError = validateName(name);
    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);

    if (nextNameError || nextEmailError || nextPasswordError) {
      setTouched({ name: true, email: true, password: true });
      if (nextNameError) {
        nameRef.current?.focus();
      } else if (nextEmailError) {
        emailRef.current?.focus();
      } else if (nextPasswordError) {
        passwordRef.current?.focus();
      }
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (!result.ok) {
        if (result.status === 409) {
          setError(dict.register.duplicateEmailError);
        } else {
          setError(dict.register.genericError);
        }
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError(dict.register.genericError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="space-y-1.5">
        <h1 className="font-display text-2xl font-semibold leading-none tracking-tight text-card-foreground">
          {dict.register.title}
        </h1>
        <CardDescription>{dict.register.subtitle}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive dark:text-rose-200"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-destructive dark:text-rose-400"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="register-name"
              className="block text-sm font-medium text-foreground"
            >
              {dict.register.nameLabel}
            </label>
            <Input
              ref={nameRef}
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={100}
              required
              placeholder={dict.register.namePlaceholder}
              value={name}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'register-name-error' : undefined}
              className={cn(
                'h-11 text-base sm:h-10 sm:text-sm',
                nameError &&
                  'border-destructive focus-visible:ring-destructive',
              )}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
            />
            {nameError && (
              <p
                id="register-name-error"
                role="alert"
                className="text-xs text-destructive dark:text-rose-300"
              >
                {nameError}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-foreground"
            >
              {dict.register.emailLabel}
            </label>
            <Input
              ref={emailRef}
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder={dict.register.emailPlaceholder}
              value={email}
              aria-invalid={Boolean(emailError)}
              aria-describedby={
                emailError ? 'register-email-error' : undefined
              }
              className={cn(
                'h-11 text-base sm:h-10 sm:text-sm',
                emailError &&
                  'border-destructive focus-visible:ring-destructive',
              )}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
            />
            {emailError && (
              <p
                id="register-email-error"
                role="alert"
                className="text-xs text-destructive dark:text-rose-300"
              >
                {emailError}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-foreground"
            >
              {dict.register.passwordLabel}
            </label>
            <PasswordInput
              ref={passwordRef}
              id="register-password"
              name="password"
              autoComplete="new-password"
              required
              placeholder={dict.register.passwordPlaceholder}
              value={password}
              showLabel={dict.showPassword}
              hideLabel={dict.hidePassword}
              hasError={Boolean(passwordError)}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={
                passwordError
                  ? 'register-password-error register-password-requirements'
                  : 'register-password-requirements'
              }
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
            />
            {passwordError && (
              <p
                id="register-password-error"
                role="alert"
                className="text-xs text-destructive dark:text-rose-300"
              >
                {passwordError}
              </p>
            )}
          </div>

          <PasswordChecklist
            id="register-password-requirements"
            checks={passwordChecks}
            hasInput={password.length > 0}
            labels={dict.passwordChecklist}
          />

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
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isSubmitting ? dict.register.submitting : dict.register.submit}
            </span>
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border/80" />
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            {dict.register.orContinueWith}
          </span>
          <div className="h-px flex-1 bg-border/80" />
        </div>

        <GoogleOAuthButton
          label={dict.register.continueWithGoogle}
          redirectingLabel={dict.redirectingToGoogle}
          rememberMe={false}
          disabled={isSubmitting}
          isRedirecting={isGoogleRedirecting}
          onRedirectStart={() => setIsGoogleRedirecting(true)}
        />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {dict.register.haveAccount}{' '}
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:min-h-0"
          >
            {dict.register.signInLink}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
