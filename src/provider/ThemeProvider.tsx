"use client";
import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * There is no theme switch on the site: it always follows the device's
 * light/dark setting. The key is new so choices saved by the old toggle
 * ("liro-theme", "liro-theme-v2") are ignored and can't override the device.
 */
export const THEME_STORAGE_KEY = "liro-theme-system";

/**
 * Site-wide theme. The chosen theme is applied as a class on <html>:
 * - dark  -> "liro-dark"  (the original design)
 * - light -> "liro-theme-light" (overrides in src/app/theme-light.scss)
 * The site always follows the visitor's device setting, and switches live
 * when the device changes.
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
