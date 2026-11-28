import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { IconPicker } from "@/components/admin/IconPicker";
import { ItemModal } from "@/components/admin/ItemModal";
import { SectionListCard } from "@/components/admin/SectionListCard";
import { SortableList } from "@/components/admin/SortableList";
import { HighlightTile } from "@/components/portfolio/About";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { highlightSchema, type Highlight } from "@/content/schema";
import { generateId, renderBoldMarkdown } from "@/lib/content";

export const Route = createFileRoute("/admin/about")({
  component: AboutEditor,
});

function AboutEditor() {
  const { content, updateContent } = useAdmin();
  const about = content.about;

  const [editing, setEditing] = useState<Highlight | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!about) return null;

  const updateParagraph = (index: number, value: string) => {
    const next = [...about.paragraphs];
    next[index] = value;
    updateContent("about", { ...about, paragraphs: next });
  };

  const addParagraph = () => {
    updateContent("about", { ...about, paragraphs: [...about.paragraphs, ""] });
  };

  const removeParagraph = (index: number) => {
    updateContent("about", {
      ...about,
      paragraphs: about.paragraphs.filter((_, i) => i !== index),
    });
  };

  const openNew = () => {
    setFormError(null);
    setIsNew(true);
    setEditing({ id: generateId(), icon: "Star", label: "", visible: true });
  };

  const openEdit = (item: Highlight) => {
    setFormError(null);
    setIsNew(false);
    setEditing({ ...item });
  };

  const saveHighlight = () => {
    if (!editing) return;
    const parsed = highlightSchema.safeParse(editing);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid highlight");
      return;
    }

    const nextHighlights = isNew
      ? [...about.highlights, parsed.data]
      : about.highlights.map((h) => (h.id === parsed.data.id ? parsed.data : h));
    updateContent("about", { ...about, highlights: nextHighlights });
    setEditing(null);
  };

  const duplicateHighlight = (item: Highlight) => {
    const idx = about.highlights.findIndex((h) => h.id === item.id);
    const copy: Highlight = {
      ...item,
      id: generateId(),
      label: `${item.label} (Copy)`,
    };
    const next = [...about.highlights];
    next.splice(idx + 1, 0, copy);
    updateContent("about", { ...about, highlights: next });
  };

  const deleteHighlight = (item: Highlight) => {
    updateContent(
      "about",
      { ...about, highlights: about.highlights.filter((h) => h.id !== item.id) },
      { previous: about, description: `highlight "${item.label}"` },
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">About</p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">About Section</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Use <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">**text**</code> for
          inline bold text in paragraphs.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Bio Paragraphs</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={addParagraph}
          >
            <Plus className="h-4 w-4" />
            Add Paragraph
          </Button>
        </div>

        <div className="space-y-4">
          {about.paragraphs.map((p, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-border p-4">
              <div className="flex items-start gap-2">
                <Textarea
                  value={p}
                  onChange={(e) => updateParagraph(i, e.target.value)}
                  rows={3}
                  className="flex-1 rounded-lg"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-destructive"
                  onClick={() => removeParagraph(i)}
                  aria-label="Remove paragraph"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Preview: {renderBoldMarkdown(p)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Highlight Tiles</h2>
            <p className="text-xs text-muted-foreground">Drag handles to reorder tiles.</p>
          </div>
          <Button type="button" size="sm" className="rounded-full" onClick={openNew}>
            <Plus className="h-4 w-4" />
            Add Highlight
          </Button>
        </div>

        <SortableList
          items={about.highlights}
          onReorder={(highlights) => updateContent("about", { ...about, highlights })}
          className="grid gap-4 sm:grid-cols-2"
          renderItem={(item, _idx, dragHandle) => (
            <SectionListCard
              dragHandle={dragHandle}
              visible={item.visible}
              onToggleVisible={() =>
                updateContent("about", {
                  ...about,
                  highlights: about.highlights.map((h) =>
                    h.id === item.id ? { ...h, visible: !h.visible } : h,
                  ),
                })
              }
              onEdit={() => openEdit(item)}
              onDuplicate={() => duplicateHighlight(item)}
              onDelete={() => deleteHighlight(item)}
            >
              <HighlightTile item={item} />
            </SectionListCard>
          )}
        />
      </section>

      <ItemModal
        open={Boolean(editing)}
        title={isNew ? "Add Highlight Tile" : "Edit Highlight Tile"}
        onClose={() => setEditing(null)}
        onSave={saveHighlight}
        form={
          editing && (
            <div className="space-y-4">
              {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Icon</label>
                <IconPicker
                  value={editing.icon}
                  onChange={(icon) => setEditing({ ...editing, icon })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Label *</label>
                <Input
                  value={editing.label}
                  onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                  placeholder="e.g. Data Analytics"
                  className="rounded-lg"
                />
              </div>
            </div>
          )
        }
        preview={editing && <HighlightTile item={editing} />}
      />
    </div>
  );
}
