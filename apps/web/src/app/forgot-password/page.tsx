import { AuthShell } from '@/components/auth/auth-shell';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import { getAuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';

export default async function ForgotPasswordPage() {
  const locale = await getRequestLocale();
  const dict = getAuthDictionary(locale);

  return (
    <AuthShell
      locale={locale}
      brand={dict.brand}
      languageLabel={dict.languageLabel}
    >
      <ForgotPasswordForm dict={dict} />
    </AuthShell>
  );
}
