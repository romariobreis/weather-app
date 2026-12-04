import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { getAuthDictionary } from '@/lib/i18n/auth-dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';

export default async function DashboardPage() {
  const locale = await getRequestLocale();
  const dict = getAuthDictionary(locale);

  return <DashboardShell dict={dict} />;
}
