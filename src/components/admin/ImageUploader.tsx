import { useState, type ChangeEvent } from "react";
import { Image as ImageIcon, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAdmin } from "./AdminContext";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_EXTS = /\.(png|jpe?g|webp|gif)$/i;

export function sanitizeUploadFilename(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : "";
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "image"}${ext}`;
}

export function ImageUploader({
  value,
  onChange,
  label = "Image",
  allowEmpty = true,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  allowEmpty?: boolean;
}) {
  const { stageUpload, resolvePreviewUrl, media } = useAdmin();
  const [showGallery, setShowGallery] = useState(false);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_EXTS.test(file.name)) {
      toast.error("Unsupported file type. Please use PNG, JPG, WebP, or GIF.");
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
      const url = `/uploads/${safeName}`;
      stageUpload({
        path: `public/uploads/${safeName}`,
        url,
        base64,
        previewDataUrl: dataUrl,
        kind: "image",
        size: file.size,
        name: safeName,
      });
      onChange(url);
      toast.success(`Staged ${safeName} (will commit on Publish)`);
    };
    reader.readAsDataURL(file);
  };

  const previewSrc = value ? resolvePreviewUrl(value) : "";
  const existingImages = media.filter((m) => m.kind === "image");

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-foreground">{label}</label>
        {existingImages.length > 0 && (
          <button
            type="button"
            onClick={() => setShowGallery((s) => !s)}
            className="text-xs font-medium text-accent hover:underline"
          >
            {showGallery ? "Hide library" : "Choose from uploaded"}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/image.jpg"
          className="min-w-0 flex-1 rounded-lg"
        />
        <Button type="button" variant="outline" size="sm" className="rounded-full" asChild>
          <label className="cursor-pointer">
            <Upload className="h-4 w-4" />
            Upload
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handleFile}
            />
          </label>
        </Button>
        {allowEmpty && value && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onChange("")}
            title="Clear image"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {showGallery && existingImages.length > 0 && (
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-secondary/40 p-2.5 sm:grid-cols-4">
          {existingImages.map((img) => (
            <button
              key={img.path}
              type="button"
              onClick={() => {
                onChange(img.url);
                setShowGallery(false);
              }}
              className="group overflow-hidden rounded-lg border border-border bg-background text-left transition hover:border-accent"
            >
              <img src={img.url} alt={img.name} className="h-14 w-full object-cover" />
              <p className="truncate px-1.5 py-1 text-[11px] text-muted-foreground group-hover:text-foreground">
                {img.name}
              </p>
            </button>
          ))}
        </div>
      )}

      {previewSrc ? (
        <div className="inline-flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-2">
          <img src={previewSrc} alt="Preview" className="h-16 w-24 rounded-lg object-cover" />
          <span className="max-w-[200px] truncate text-xs text-muted-foreground">{value}</span>
        </div>
      ) : (
        <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <ImageIcon className="h-3.5 w-3.5" />
          No image selected (max 5 MB)
        </div>
      )}
    </div>
  );
}
