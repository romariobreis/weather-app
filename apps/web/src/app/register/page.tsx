import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-shell';
import { RegisterForm } from '@/components/auth/register-form';
import { getAuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const dict = getAuthDictionary(locale);
  return { title: dict.register.pageTitle };
}

export default async function RegisterPage() {
  const locale = await getRequestLocale();
  const dict = getAuthDictionary(locale);

  return (
    <AuthShell
      locale={locale}
      brand={dict.brand}
      languageLabel={dict.languageLabel}
      skipToContent={dict.skipToContent}
      brandHomeAria={dict.brandHomeAria}
    >
      <RegisterForm dict={dict} />
    </AuthShell>
  );
}
