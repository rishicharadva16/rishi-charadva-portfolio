import { RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdmin } from "./AdminContext";

export function UndoBanner() {
  const { undoSnapshot, undoLastDelete, dismissUndo } = useAdmin();
  if (!undoSnapshot) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background px-4 py-3 shadow-sm">
      <p className="text-sm text-foreground">
        Deleted <span className="font-semibold">{undoSnapshot.description}</span>
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="rounded-full"
          onClick={undoLastDelete}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Undo
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          onClick={dismissUndo}
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
