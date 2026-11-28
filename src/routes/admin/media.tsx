import { createFileRoute } from "@tanstack/react-router";
import { type ChangeEvent } from "react";
import { Check, FileText, Trash2, Undo2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin/AdminContext";
import { sanitizeUploadFilename } from "@/components/admin/ImageUploader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/media")({
  component: MediaPage,
});

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_EXTS = /\.(png|jpe?g|webp|gif)$/i;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function MediaPage() {
  const {
    content,
    media,
    pendingUploads,
    pendingDeletes,
    stageUpload,
    unstageUpload,
    toggleDeleteMedia,
  } = useAdmin();

  const referencedUrls = new Set<string>();
  if (content.hero?.profileImage) referencedUrls.add(content.hero.profileImage);
  if (content.hero?.resumeUrl) referencedUrls.add(content.hero.resumeUrl);
  for (const p of content.projects?.items ?? []) {
    if (p.image) referencedUrls.add(p.image);
  }
  for (const c of content.certificates?.items ?? []) {
    if (c.image) referencedUrls.add(c.image);
  }

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_EXTS.test(file.name)) {
      toast.error("Unsupported image format. Use PNG, JPG, WebP, or GIF.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image exceeds 5 MB limit.");
      return;
    }

    const safeName = sanitizeUploadFilename(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] ?? "";
      stageUpload({
        path: `public/uploads/${safeName}`,
        url: `/uploads/${safeName}`,
        base64,
        previewDataUrl: dataUrl,
        kind: "image",
        size: file.size,
        name: safeName,
      });
      toast.success(`Staged ${safeName}. Click Publish changes to commit.`);
    };
    reader.readAsDataURL(file);
  };

  const handleResumeUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Resume must be a PDF file.");
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      toast.error("PDF exceeds 10 MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] ?? "";
      stageUpload({
        path: "public/rishi-charadva-resume.pdf",
        url: "/rishi-charadva-resume.pdf",
        base64,
        previewDataUrl: dataUrl,
        kind: "resume",
        size: file.size,
        name: "rishi-charadva-resume.pdf",
      });
      toast.success("Staged replacement resume PDF. Click Publish changes to commit.");
    };
    reader.readAsDataURL(file);
  };

  const images = media.filter((m) => m.kind === "image");
  const resume = media.find((m) => m.kind === "resume");

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Media & Files
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Media Library</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload images, replace your resume PDF, and clean up unused files. All changes commit
          together when you click Publish.
        </p>
      </div>

      {/* Upload Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-foreground">Upload Image</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            PNG, JPG, WebP, or GIF up to 5 MB. Saved to <code>/uploads/</code>.
          </p>
          <Button type="button" variant="outline" className="rounded-full" asChild>
            <label className="cursor-pointer">
              <Upload className="h-4 w-4" />
              Choose Image
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
          </Button>
        </section>

        <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-foreground">Resume PDF</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            {resume
              ? `Current file: ${resume.name} (${formatBytes(resume.size)})`
              : "No resume file found yet."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="rounded-full" asChild>
              <label className="cursor-pointer">
                <FileText className="h-4 w-4" />
                Replace Resume PDF (≤ 10 MB)
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={handleResumeUpload}
                />
              </label>
            </Button>
            {resume && (
              <Button asChild variant="ghost" size="sm" className="rounded-full">
                <a href={resume.url} target="_blank" rel="noreferrer">
                  View Current
                </a>
              </Button>
            )}
          </div>
        </section>
      </div>

      {/* Staged Uploads */}
      {pendingUploads.length > 0 && (
        <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            Staged for Next Publish ({pendingUploads.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pendingUploads.map((u) => (
              <div
                key={u.path}
                className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-3"
              >
                {u.kind === "image" ? (
                  <img
                    src={u.previewDataUrl}
                    alt={u.name}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                ) : (
                  <div className="grid h-12 w-12 place-items-center rounded-lg bg-accent/10 text-accent">
                    <FileText className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(u.size)}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => unstageUpload(u.path)}
                  aria-label="Remove staged file"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Existing Uploaded Images */}
      <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Uploaded Images ({images.length})
        </h2>
        {images.length === 0 ? (
          <p className="text-sm text-muted-foreground">No images found in public/uploads/.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((item) => {
              const inUse = referencedUrls.has(item.url);
              const markedDelete = pendingDeletes.includes(item.path);

              return (
                <div
                  key={item.path}
                  className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm"
                >
                  <div className="aspect-[16/10] bg-secondary">
                    <img
                      src={item.url}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">{item.name}</p>
                      <span className="text-xs text-muted-foreground">
                        {formatBytes(item.size)}
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{item.url}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span
                        className={
                          inUse
                            ? "inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-medium text-accent"
                            : "rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                        }
                      >
                        {inUse ? (
                          <>
                            <Check className="h-3 w-3" /> In use
                          </>
                        ) : (
                          "Unused"
                        )}
                      </span>

                      {!inUse && (
                        <Button
                          type="button"
                          size="sm"
                          variant={markedDelete ? "outline" : "ghost"}
                          className="h-7 rounded-full px-2.5 text-xs text-destructive"
                          onClick={() => toggleDeleteMedia(item.path)}
                        >
                          {markedDelete ? (
                            <>
                              <Undo2 className="h-3 w-3" />
                              Keep
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
