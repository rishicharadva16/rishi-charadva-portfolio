import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmin } from "./AdminContext";

export function PublishDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    getChangeSummary,
    dirty,
    pendingUploads,
    pendingDeletes,
    publish,
    publishing,
    conflictMessage,
    clearConflict,
    loadContent,
    lastPublishResult,
    clearPublishResult,
    mode,
  } = useAdmin();

  const summary = getChangeSummary();
  const defaultMsg = (() => {
    const names = Array.from(dirty);
    if (pendingUploads.length > 0 || pendingDeletes.length > 0) names.push("media");
    return `admin: update ${names.join(", ") || "content"}`;
  })();

  const [message, setMessage] = useState(defaultMsg);

  useEffect(() => {
    if (open) {
      setMessage(defaultMsg);
    }
  }, [open, defaultMsg]);

  if (!open) return null;

  const handleClose = () => {
    clearConflict();
    clearPublishResult();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4 backdrop-blur-sm">
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-background shadow-lg"
        role="dialog"
        aria-modal="true"
        aria-label="Publish changes"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {mode === "github" ? "GitHub Commit" : "Local Save"}
            </p>
            <h2 className="text-lg font-bold tracking-tight text-foreground">Publish changes</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={handleClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="space-y-4 p-6">
          {lastPublishResult ? (
            <div className="space-y-4 rounded-xl border border-border bg-secondary/60 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    {lastPublishResult.commitUrl
                      ? "Changes committed to GitHub"
                      : "Changes saved locally"}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {lastPublishResult.message}
                  </p>
                </div>
              </div>
              {lastPublishResult.commitUrl && (
                <Button asChild variant="outline" size="sm" className="rounded-full">
                  <a href={lastPublishResult.commitUrl} target="_blank" rel="noreferrer">
                    View Commit on GitHub
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              )}
            </div>
          ) : (
            <>
              {conflictMessage && (
                <div className="space-y-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
                  <div className="flex items-start gap-2.5 text-sm text-destructive">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{conflictMessage}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={async () => {
                      await loadContent(true);
                      handleClose();
                    }}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reload latest
                  </Button>
                </div>
              )}

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Summary of changes
                </p>
                {summary.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No pending changes.</p>
                ) : (
                  <ul className="divide-y divide-border rounded-xl border border-border">
                    {summary.map((item) => (
                      <li
                        key={item.key}
                        className="flex items-center justify-between px-4 py-2.5 text-sm"
                      >
                        <span className="font-medium text-foreground">{item.label}</span>
                        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
                          {item.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Commit message
                </label>
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="rounded-lg"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border bg-secondary/40 px-6 py-4">
          {lastPublishResult ? (
            <Button type="button" className="rounded-full" onClick={handleClose}>
              Done
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={handleClose}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="rounded-full"
                disabled={summary.length === 0 || publishing}
                onClick={() => void publish(message)}
              >
                {publishing
                  ? "Publishing..."
                  : mode === "github"
                    ? "Confirm & Publish"
                    : "Save Locally"}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
