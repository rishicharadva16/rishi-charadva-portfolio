import { useState, type ReactNode } from "react";
import { Copy, Edit, Eye, EyeOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SectionListCard({
  dragHandle,
  visible,
  onToggleVisible,
  onEdit,
  onDuplicate,
  onDelete,
  children,
}: {
  dragHandle: ReactNode;
  visible: boolean;
  onToggleVisible: () => void;
  onEdit: () => void;
  onDuplicate?: () => void;
  onDelete: () => void;
  children: ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-background p-5 shadow-sm transition",
        !visible && "opacity-60",
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          {dragHandle}
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
              visible ? "bg-accent/10 text-accent" : "bg-secondary text-muted-foreground",
            )}
          >
            {visible ? "Visible" : "Hidden"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 rounded-full px-2.5 text-xs"
            onClick={onToggleVisible}
          >
            {visible ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Hide
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-accent" />
                Show
              </>
            )}
          </Button>
          {onDuplicate && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 rounded-full px-2.5 text-xs"
              onClick={onDuplicate}
            >
              <Copy className="h-3.5 w-3.5" />
              Duplicate
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full px-3 text-xs"
            onClick={onEdit}
          >
            <Edit className="h-3.5 w-3.5" />
            Edit
          </Button>
          {confirming ? (
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="h-8 rounded-full px-3 text-xs"
                onClick={() => {
                  setConfirming(false);
                  onDelete();
                }}
              >
                Confirm delete
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 rounded-full px-2 text-xs"
                onClick={() => setConfirming(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:bg-destructive/10"
              onClick={() => setConfirming(true)}
              aria-label="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {children}
    </div>
  );
}
