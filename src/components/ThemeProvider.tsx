"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/** React 19: client re-mounts use a non-executable script type; SSR copy still prevents theme flash. */
const themeScriptProps =
  typeof window === "undefined" ? undefined : ({ type: "application/json" } as const);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      storageKey="trustnet-theme"
      disableTransitionOnChange={false}
      scriptProps={themeScriptProps}
    >
      {children}
    </NextThemesProvider>
  );
}