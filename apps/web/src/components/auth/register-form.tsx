'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, UserPlus } from 'lucide-react';
import { PasswordChecklist } from '@/components/auth/password-checklist';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { registerUser } from '@/lib/auth-client';
import type { AuthDictionary } from '@/lib/i18n/auth-dictionaries';
import {
  evaluatePasswordStrength,
  isValidEmailFormat,
} from '@/lib/password-rules';

interface RegisterFormProps {
  dict: AuthDictionary;
}

export function RegisterForm({ dict }: RegisterFormProps) {
  const router = useRouter();
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const passwordChecks = evaluatePasswordStrength(password);
  const isFormValid =
    name.trim().length > 0 &&
    isValidEmailFormat(email) &&
    passwordChecks.isValid;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid || isSubmitting) {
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
    <Card className="border-border/80 bg-card/90 shadow-xl">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl">{dict.register.title}</CardTitle>
        <CardDescription>{dict.register.subtitle}</CardDescription>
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
              htmlFor="register-name"
              className="block text-sm font-medium text-foreground"
            >
              {dict.register.nameLabel}
            </label>
            <Input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder={dict.register.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-foreground"
            >
              {dict.register.emailLabel}
            </label>
            <Input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder={dict.register.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-foreground"
            >
              {dict.register.passwordLabel}
            </label>
            <Input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              placeholder={dict.register.passwordPlaceholder}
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
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>
              {isSubmitting ? dict.register.submitting : dict.register.submit}
            </span>
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {dict.register.haveAccount}{' '}
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            {dict.register.signInLink}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
