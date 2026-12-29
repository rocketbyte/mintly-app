import type { ReactNode } from 'react';
import { ScrollViewStyleReset } from 'expo-router/html';
import { darkTheme, lightTheme } from '@/constants/theme';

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
        <title>Kualtico</title>
        <meta name="description" content="Kualtico reads your bank emails and shows how your money is doing." />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content={lightTheme.bg} />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content={darkTheme.bg} />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
