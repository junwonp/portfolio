import '@/lib/styles/theme.css';
import '@/lib/styles/fonts.generated.css';
import '@/lib/styles/typography.css';
import '@/lib/styles/prism.css';
import '@/app/globals.css';

import type { ReactNode } from 'react';

import type { Language } from '@/lib/utils/language';

interface RootDocumentProps {
  children: ReactNode;
  lang: Language;
}

// The app has several root layouts, so the document shell lives here. It must
// stay request-independent: vinext only stores static renders in its shared
// cache, and a `headers()` or `cookies()` read here would make every page
// dynamic. `lang` comes from the route instead.
export function RootDocument({ children, lang }: Readonly<RootDocumentProps>) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script src="/theme-initializer.js" />
      </head>
      <body>{children}</body>
    </html>
  );
}
