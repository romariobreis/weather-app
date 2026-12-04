import { AuthShell } from '@/components/auth/auth-shell';
import { LoginForm } from '@/components/auth/login-form';
import { getAuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';

export default async function LoginPage() {
  const locale = await getRequestLocale();
  const dict = getAuthDictionary(locale);

  return (
    <AuthShell
      locale={locale}
      brand={dict.brand}
      languageLabel={dict.languageLabel}
    >
      <LoginForm dict={dict} />
    </AuthShell>
  );
}
