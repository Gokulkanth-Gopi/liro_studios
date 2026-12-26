"use client";
import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Where the visitor's choice from the header button is saved. The key differs
 * from the old toggle's ("liro-theme", "liro-theme-v2") so those are ignored.
 */
export const THEME_STORAGE_KEY = "liro-theme-system";

/**
 * Site-wide theme. The chosen theme is applied as a class on <html>:
 * - dark  -> "liro-dark"  (the original design)
 * - light -> "liro-theme-light" (overrides in src/app/theme-light.scss)
 * It follows the visitor's device until they pick a theme with the header button
 * (ThemeToggle); that choice is then remembered.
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
      defaultTheme="system"
      enableSystem
      storageKey={THEME_STORAGE_KEY}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
