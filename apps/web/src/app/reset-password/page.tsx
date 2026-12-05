import { AuthShell } from '@/components/auth/auth-shell';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';
import { getAuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const [locale, resolvedParams] = await Promise.all([
    getRequestLocale(),
    searchParams,
  ]);
  const dict = getAuthDictionary(locale);
  const rawToken = resolvedParams.token;
  const token = Array.isArray(rawToken) ? (rawToken[0] ?? null) : (rawToken ?? null);

  return (
    <AuthShell
      locale={locale}
      brand={dict.brand}
      languageLabel={dict.languageLabel}
    >
      <ResetPasswordForm dict={dict} token={token} />
    </AuthShell>
  );
}
