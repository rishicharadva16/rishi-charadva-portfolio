import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { getIcon, iconNames } from "@/lib/icon-registry";
import { cn } from "@/lib/utils";

export function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (name: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const CurrentIcon = getIcon(value);
  const filtered = iconNames.filter((name) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-sm shadow-sm transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <span className="flex items-center gap-2 truncate">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-accent/10 text-accent">
            {CurrentIcon && <CurrentIcon className="h-4 w-4" />}
          </span>
          <span className="truncate text-foreground">{value || "Select icon"}</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1.5 w-72 rounded-2xl border border-border bg-background p-3 shadow-lg">
          <div className="relative mb-2.5">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search icons..."
              className="rounded-lg pl-8 text-xs"
              autoFocus
            />
          </div>
          <div className="grid max-h-52 grid-cols-6 gap-1.5 overflow-y-auto pr-1">
            {filtered.map((name) => {
              const Icon = getIcon(name);
              const selected = name === value;
              return (
                <button
                  key={name}
                  type="button"
                  title={name}
                  onClick={() => {
                    onChange(name);
                    setOpen(false);
                    setSearch("");
                  }}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-lg transition",
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/60 text-foreground hover:bg-accent/10 hover:text-accent",
                  )}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="col-span-6 py-4 text-center text-xs text-muted-foreground">
                No matching icons
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
