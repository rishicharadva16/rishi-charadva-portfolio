import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { BulletEditor } from "@/components/admin/BulletEditor";
import { IconPicker } from "@/components/admin/IconPicker";
import { ItemModal } from "@/components/admin/ItemModal";
import { SectionListCard } from "@/components/admin/SectionListCard";
import { SortableList } from "@/components/admin/SortableList";
import { TagEditor } from "@/components/admin/TagEditor";
import { ExperienceCard } from "@/components/portfolio/Experience";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { experienceItemSchema, type ExperienceItem } from "@/content/schema";
import { generateId } from "@/lib/content";

export const Route = createFileRoute("/admin/experience")({
  component: ExperienceEditor,
});

function ExperienceEditor() {
  const { content, updateContent } = useAdmin();
  const experience = content.experience;

  const [editing, setEditing] = useState<ExperienceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!experience) return null;

  const openNew = () => {
    setFormError(null);
    setIsNew(true);
    setEditing({
      id: generateId(),
      title: "",
      period: "",
      company: "",
      icon: "Briefcase",
      responsibilities: [],
      skills: [],
      visible: true,
    });
  };

  const openEdit = (item: ExperienceItem) => {
    setFormError(null);
    setIsNew(false);
    setEditing({
      ...item,
      responsibilities: [...item.responsibilities],
      skills: [...item.skills],
    });
  };

  const saveItem = () => {
    if (!editing) return;
    const parsed = experienceItemSchema.safeParse(editing);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid experience entry");
      return;
    }

    const nextItems = isNew
      ? [...experience.items, parsed.data]
      : experience.items.map((e) => (e.id === parsed.data.id ? parsed.data : e));
    updateContent("experience", { ...experience, items: nextItems });
    setEditing(null);
  };

  const duplicateItem = (item: ExperienceItem) => {
    const idx = experience.items.findIndex((e) => e.id === item.id);
    const copy: ExperienceItem = {
      ...item,
      id: generateId(),
      title: `${item.title} (Copy)`,
      responsibilities: [...item.responsibilities],
      skills: [...item.skills],
    };
    const next = [...experience.items];
    next.splice(idx + 1, 0, copy);
    updateContent("experience", { ...experience, items: next });
  };

  const deleteItem = (item: ExperienceItem) => {
    updateContent(
      "experience",
      { ...experience, items: experience.items.filter((e) => e.id !== item.id) },
      { previous: experience, description: `experience "${item.title}"` },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Experience
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Experience</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage work experience cards, responsibilities, and skills learned.
          </p>
        </div>
        <Button type="button" className="rounded-full" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Experience
        </Button>
      </div>

      <SortableList
        items={experience.items}
        onReorder={(items) => updateContent("experience", { ...experience, items })}
        renderItem={(item, _idx, dragHandle) => (
          <SectionListCard
            dragHandle={dragHandle}
            visible={item.visible}
            onToggleVisible={() =>
              updateContent("experience", {
                ...experience,
                items: experience.items.map((e) =>
                  e.id === item.id ? { ...e, visible: !e.visible } : e,
                ),
              })
            }
            onEdit={() => openEdit(item)}
            onDuplicate={() => duplicateItem(item)}
            onDelete={() => deleteItem(item)}
          >
            <ExperienceCard item={item} />
          </SectionListCard>
        )}
      />

      <ItemModal
        open={Boolean(editing)}
        title={isNew ? "Add Experience" : "Edit Experience"}
        onClose={() => setEditing(null)}
        onSave={saveItem}
        form={
          editing && (
            <div className="space-y-4">
              {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Job Title *
                  </label>
                  <Input
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    placeholder="e.g. Data Science Intern"
                    className="rounded-lg"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Icon</label>
                  <IconPicker
                    value={editing.icon}
                    onChange={(icon) => setEditing({ ...editing, icon })}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Company
                  </label>
                  <Input
                    value={editing.company}
                    onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                    className="rounded-lg"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Period</label>
                  <Input
                    value={editing.period}
                    onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                    placeholder="Jan 2026 – April 2026"
                    className="rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Responsibilities
                </label>
                <BulletEditor
                  items={editing.responsibilities}
                  onChange={(responsibilities) => setEditing({ ...editing, responsibilities })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Skills Learned
                </label>
                <TagEditor
                  tags={editing.skills}
                  onChange={(skills) => setEditing({ ...editing, skills })}
                  placeholder="Add skill..."
                />
              </div>
            </div>
          )
        }
        preview={editing && <ExperienceCard item={editing} />}
      />
    </div>
  );
}
