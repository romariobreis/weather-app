import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-shell';
import { LoginForm } from '@/components/auth/login-form';
import { getAuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';

interface LoginPageProps {
  searchParams: Promise<{ error?: string; reason?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const dict = getAuthDictionary(locale);
  return { title: dict.login.pageTitle };
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [locale, params] = await Promise.all([
    getRequestLocale(),
    searchParams,
  ]);
  const dict = getAuthDictionary(locale);
  const initialError =
    params.error === 'oauth_failed' ? dict.login.oauthFailedError : null;
  const initialSessionExpired = params.reason === 'session_expired';

  return (
    <AuthShell
      locale={locale}
      brand={dict.brand}
      languageLabel={dict.languageLabel}
      skipToContent={dict.skipToContent}
      brandHomeAria={dict.brandHomeAria}
    >
      <LoginForm
        dict={dict}
        initialError={initialError}
        initialSessionExpired={initialSessionExpired}
      />
    </AuthShell>
  );
}
