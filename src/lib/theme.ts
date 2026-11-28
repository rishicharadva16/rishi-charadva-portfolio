import type { ThemeContent } from "@/content/schema";

export const DEFAULT_THEME: ThemeContent = {
  primaryHex: "#1E3A8A",
  accentHex: "#3B82F6",
  radiusRem: 0.625,
};

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Convert #RRGGBB hex color to CSS oklch(L C H) string */
export function hexToOklch(hex: string): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "oklch(0.339 0.128 267.5)";

  const r = srgbToLinear(parseInt(clean.slice(0, 2), 16) / 255);
  const g = srgbToLinear(parseInt(clean.slice(2, 4), 16) / 255);
  const b = srgbToLinear(parseInt(clean.slice(4, 6), 16) / 255);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;

  return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`;
}

export function isDefaultTheme(theme: ThemeContent): boolean {
  return (
    theme.primaryHex.toUpperCase() === DEFAULT_THEME.primaryHex &&
    theme.accentHex.toUpperCase() === DEFAULT_THEME.accentHex &&
    Math.abs(theme.radiusRem - DEFAULT_THEME.radiusRem) < 0.001
  );
}

export function applyThemeCssVars(theme: ThemeContent) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (isDefaultTheme(theme)) {
    root.style.removeProperty("--primary");
    root.style.removeProperty("--secondary-foreground");
    root.style.removeProperty("--accent");
    root.style.removeProperty("--ring");
    root.style.removeProperty("--radius");
    return;
  }

  const primaryOklch = hexToOklch(theme.primaryHex);
  const accentOklch = hexToOklch(theme.accentHex);
  root.style.setProperty("--primary", primaryOklch);
  root.style.setProperty("--secondary-foreground", primaryOklch);
  root.style.setProperty("--accent", accentOklch);
  root.style.setProperty("--ring", accentOklch);
  root.style.setProperty("--radius", `${theme.radiusRem}rem`);
}
