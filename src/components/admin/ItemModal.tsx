import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function ItemModal({
  open,
  title,
  onClose,
  onSave,
  saveLabel = "Save Changes",
  wide = false,
  form,
  preview,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  onSave: () => void;
  saveLabel?: string;
  wide?: boolean;
  form: ReactNode;
  preview?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4 backdrop-blur-sm">
      <div
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-lg ${
          wide ? "max-w-6xl" : "max-w-5xl"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Editor</p>
            <h2 className="text-lg font-bold tracking-tight text-foreground">{title}</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div
          className={`grid flex-1 gap-6 overflow-y-auto p-6 ${
            wide ? "" : "lg:grid-cols-[1.15fr_0.85fr]"
          }`}
        >
          <div className="space-y-4">{form}</div>

          {preview && (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Live Preview
              </p>
              <div className="rounded-2xl border border-border bg-secondary/60 p-5">
                {preview}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border bg-secondary/40 px-6 py-4">
          <Button type="button" variant="outline" className="rounded-full" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" className="rounded-full" onClick={onSave}>
            {saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
