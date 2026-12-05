import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/space-grotesk';
import type { Metadata } from 'next';
import { getLandingDictionary } from '@/lib/i18n/dictionaries';
import { getRequestLocale } from '@/lib/i18n/server';
import { getRequestTheme } from '@/lib/theme-server';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const dict = getLandingDictionary(locale);

  return {
    title: dict.meta.title,
    description: dict.meta.description,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, theme] = await Promise.all([
    getRequestLocale(),
    getRequestTheme(),
  ]);

  return (
    <html
      lang={locale}
      className={theme}
      data-theme={theme}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-background text-foreground selection:bg-primary/25 selection:text-foreground"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
