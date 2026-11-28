import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ItemModal } from "@/components/admin/ItemModal";
import { SectionListCard } from "@/components/admin/SectionListCard";
import { SortableList } from "@/components/admin/SortableList";
import { CertificateCard } from "@/components/portfolio/Certificates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { certificateSchema, type Certificate } from "@/content/schema";
import { generateId } from "@/lib/content";

export const Route = createFileRoute("/admin/certificates")({
  component: CertificatesEditor,
});

function CertificatesEditor() {
  const { content, updateContent, resolvePreviewUrl } = useAdmin();
  const certificates = content.certificates;

  const [editing, setEditing] = useState<Certificate | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!certificates) return null;

  const openNew = () => {
    setFormError(null);
    setIsNew(true);
    setEditing({
      id: generateId(),
      name: "",
      issuer: "",
      date: new Date().getFullYear().toString(),
      url: "#",
      image: "",
      visible: true,
    });
  };

  const openEdit = (cert: Certificate) => {
    setFormError(null);
    setIsNew(false);
    setEditing({ ...cert, image: cert.image ?? "" });
  };

  const saveCert = () => {
    if (!editing) return;
    const parsed = certificateSchema.safeParse(editing);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid certificate");
      return;
    }

    const nextItems = isNew
      ? [...certificates.items, parsed.data]
      : certificates.items.map((c) => (c.id === parsed.data.id ? parsed.data : c));
    updateContent("certificates", { ...certificates, items: nextItems });
    setEditing(null);
  };

  const duplicateCert = (cert: Certificate) => {
    const idx = certificates.items.findIndex((c) => c.id === cert.id);
    const copy: Certificate = {
      ...cert,
      id: generateId(),
      name: `${cert.name} (Copy)`,
    };
    const next = [...certificates.items];
    next.splice(idx + 1, 0, copy);
    updateContent("certificates", { ...certificates, items: next });
  };

  const deleteCert = (cert: Certificate) => {
    updateContent(
      "certificates",
      { ...certificates, items: certificates.items.filter((c) => c.id !== cert.id) },
      { previous: certificates, description: `certificate "${cert.name}"` },
    );
  };

  const withPreviewImage = (c: Certificate): Certificate => ({
    ...c,
    image: c.image ? resolvePreviewUrl(c.image) : "",
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Certificates
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Certificates</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every added or duplicated certificate uses the exact public card design.
          </p>
        </div>
        <Button type="button" className="rounded-full" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Certificate
        </Button>
      </div>

      <SortableList
        items={certificates.items}
        onReorder={(items) => updateContent("certificates", { ...certificates, items })}
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        renderItem={(cert, _idx, dragHandle) => (
          <SectionListCard
            dragHandle={dragHandle}
            visible={cert.visible}
            onToggleVisible={() =>
              updateContent("certificates", {
                ...certificates,
                items: certificates.items.map((c) =>
                  c.id === cert.id ? { ...c, visible: !c.visible } : c,
                ),
              })
            }
            onEdit={() => openEdit(cert)}
            onDuplicate={() => duplicateCert(cert)}
            onDelete={() => deleteCert(cert)}
          >
            <CertificateCard certificate={withPreviewImage(cert)} />
          </SectionListCard>
        )}
      />

      <ItemModal
        open={Boolean(editing)}
        title={isNew ? "Add Certificate" : "Edit Certificate"}
        onClose={() => setEditing(null)}
        onSave={saveCert}
        form={
          editing && (
            <div className="space-y-4">
              {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Certificate Name *
                </label>
                <Input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="e.g. Python for Data Science"
                  className="rounded-lg"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Issuer / Platform
                  </label>
                  <Input
                    value={editing.issuer}
                    onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                    placeholder="e.g. Coursera"
                    className="rounded-lg"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Date</label>
                  <Input
                    value={editing.date}
                    onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                    placeholder="e.g. 2026"
                    className="rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Certificate URL
                </label>
                <Input
                  value={editing.url}
                  onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                  placeholder="https://..."
                  className="rounded-lg"
                />
              </div>
              <ImageUploader
                label="Certificate Image (optional)"
                value={editing.image ?? ""}
                onChange={(image) => setEditing({ ...editing, image })}
              />
            </div>
          )
        }
        preview={editing && <CertificateCard certificate={withPreviewImage(editing)} />}
      />
    </div>
  );
}
