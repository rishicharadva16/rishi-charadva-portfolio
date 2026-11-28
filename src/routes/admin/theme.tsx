import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_THEME, applyThemeCssVars, hexToOklch } from "@/lib/theme";
import type { ThemeContent } from "@/content/schema";

export const Route = createFileRoute("/admin/theme")({
  component: ThemeEditor,
});

function ThemeEditor() {
  const { content, updateContent } = useAdmin();
  const theme = content.theme ?? DEFAULT_THEME;

  const updateTheme = (next: ThemeContent) => {
    updateContent("theme", next);
    applyThemeCssVars(next);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Appearance
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Theme</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Customize the two brand colors and base corner radius. Converted automatically to{" "}
            <code>oklch</code> CSS variables.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => updateTheme({ ...DEFAULT_THEME })}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset to defaults
        </Button>
      </div>

      <section className="space-y-6 rounded-2xl border border-border bg-background p-6 shadow-sm">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Primary Color (Navy)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.primaryHex}
                onChange={(e) =>
                  updateTheme({ ...theme, primaryHex: e.target.value.toUpperCase() })
                }
                className="h-9 w-12 cursor-pointer rounded-lg border border-input bg-transparent p-1"
              />
              <Input
                value={theme.primaryHex}
                onChange={(e) => updateTheme({ ...theme, primaryHex: e.target.value })}
                className="rounded-lg font-mono text-sm"
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{hexToOklch(theme.primaryHex)}</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Accent Color (Blue)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.accentHex}
                onChange={(e) => updateTheme({ ...theme, accentHex: e.target.value.toUpperCase() })}
                className="h-9 w-12 cursor-pointer rounded-lg border border-input bg-transparent p-1"
              />
              <Input
                value={theme.accentHex}
                onChange={(e) => updateTheme({ ...theme, accentHex: e.target.value })}
                className="rounded-lg font-mono text-sm"
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{hexToOklch(theme.accentHex)}</p>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">Base Corner Radius</label>
            <span className="text-xs font-medium text-accent">{theme.radiusRem}rem</span>
          </div>
          <input
            type="range"
            min={0.25}
            max={1.25}
            step={0.025}
            value={theme.radiusRem}
            onChange={(e) =>
              updateTheme({ ...theme, radiusRem: Number.parseFloat(e.target.value) })
            }
            className="w-full accent-primary"
          />
        </div>

        <div className="rounded-xl border border-border bg-secondary/60 p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Preview
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" className="rounded-full">
              Primary Button
            </Button>
            <Button type="button" variant="outline" className="rounded-full">
              Outline Button
            </Button>
            <span className="rounded-md bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
              Accent Chip
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
