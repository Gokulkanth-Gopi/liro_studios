"use client";
import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Site-wide theme. The chosen theme is applied as a class on <html>:
 * - dark  -> "liro-dark"  (the original design)
 * - light -> "liro-theme-light" (overrides in src/app/theme-light.scss)
 * The choice is remembered in localStorage under "liro-theme".
 */
export default function ThemeProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <NextThemesProvider
      attribute="class"
      value={{ dark: "liro-dark", light: "liro-theme-light" }}
      defaultTheme="dark"
      enableSystem={false}
      storageKey="liro-theme"
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
