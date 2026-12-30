import type { ReactNode } from 'react';
import { ScrollViewStyleReset } from 'expo-router/html';
import { APP_NAME } from '@/constants/brand';
import { darkTheme, lightTheme } from '@/constants/theme';

/** Letters where the font puts them, not at the nearest pixel, states that links cannot have from their own style, and one ring for the keyboard. The theme gives the colours. */
const STATES = `
body,button,input,textarea{text-rendering:geometricPrecision;word-spacing:.03em}
:focus-visible{outline:2px solid var(--ring,currentColor);outline-offset:2px}
[data-inside]:focus-visible{outline-offset:-2px}
[data-surface=main]{--ring:#FFFFFF;--hover:var(--main-hover)}
a:hover:not([aria-current]){background-color:var(--hover)}
a:active{transform:scale(.98)}
`;

/** The page that every exported address starts from. It only runs while exporting. */
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        {/* `resizes-content` keeps what is at the bottom above the keyboard. */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
        />
        <title>{APP_NAME}</title>
        <meta name="description" content={`${APP_NAME} reads your bank emails and shows how your money is doing.`} />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content={lightTheme.bg} />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content={darkTheme.bg} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: STATES }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
