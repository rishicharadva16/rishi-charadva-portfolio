import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TagEditor({
  tags,
  onChange,
  placeholder = "Add item...",
  variant = "pill",
}: {
  tags: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  variant?: "pill" | "accent";
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setDraft("");
  };

  return (
    <div className="space-y-2.5">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className={cn(
                "inline-flex items-center gap-1.5 text-xs font-medium",
                variant === "accent"
                  ? "rounded-md bg-accent/10 px-2.5 py-1 text-accent"
                  : "rounded-full border border-border bg-secondary px-3 py-1 text-foreground",
              )}
            >
              <span>{tag}</span>
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => onChange(tags.filter((_, i) => i !== idx))}
                className="rounded-full p-0.5 text-muted-foreground transition hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className="rounded-lg"
        />
        <Button type="button" variant="outline" size="sm" onClick={add} className="rounded-full">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>
    </div>
  );
}
