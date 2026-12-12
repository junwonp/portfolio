'use client';

import { useRouter } from 'next/navigation';
import React, { createContext, useContext } from 'react';

import { getLabels } from '@/lib/portfolio/labels';
import { getLocalizedPathname, type Language } from '@/lib/utils/language';

interface LocaleContextType {
  locale: Language;
  labels: ReturnType<typeof getLabels>;
  setLocale: (newLocale: Language) => void;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export function LocaleProvider({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  initialLocale: Language;
}) {
  const [locale, setLocaleState] = React.useState<Language>(initialLocale);
  const [prevInitialLocale, setPrevInitialLocale] = React.useState<Language>(initialLocale);
  const router = useRouter();

  if (initialLocale !== prevInitialLocale) {
    setLocaleState(initialLocale);
    setPrevInitialLocale(initialLocale);
  }

  const setLocale = React.useCallback(
    (newLocale: Language) => {
      setLocaleState(newLocale);
      const currentPathname = window.location.pathname;
      const nextPathname = getLocalizedPathname(currentPathname, newLocale);

      if (nextPathname === currentPathname) return;

      router.push(`${nextPathname}${window.location.search}${window.location.hash}`);
    },
    [router],
  );

  React.useEffect(() => {
    // The server sets <html lang> only on a full load; client-side switches must update it.
    document.documentElement.lang = locale;
  }, [locale]);

  // A stable value keeps every useLocale consumer from re-rendering on unrelated parent renders.
  const value = React.useMemo(
    () => ({ locale, labels: getLabels(locale), setLocale }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}
