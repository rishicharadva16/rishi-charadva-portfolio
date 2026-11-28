import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { ItemModal } from "@/components/admin/ItemModal";
import { SectionListCard } from "@/components/admin/SectionListCard";
import { SortableList } from "@/components/admin/SortableList";
import { TagEditor } from "@/components/admin/TagEditor";
import { EducationCard } from "@/components/portfolio/Education";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { educationItemSchema, type EducationItem } from "@/content/schema";
import { generateId } from "@/lib/content";

export const Route = createFileRoute("/admin/education")({
  component: EducationEditor,
});

function EducationEditor() {
  const { content, updateContent } = useAdmin();
  const education = content.education;

  const [editing, setEditing] = useState<EducationItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!education) return null;

  const openNew = () => {
    setFormError(null);
    setIsNew(true);
    setEditing({
      id: generateId(),
      degree: "",
      period: "",
      institution: "",
      coursework: [],
      visible: true,
    });
  };

  const openEdit = (item: EducationItem) => {
    setFormError(null);
    setIsNew(false);
    setEditing({ ...item, coursework: [...item.coursework] });
  };

  const saveItem = () => {
    if (!editing) return;
    const parsed = educationItemSchema.safeParse(editing);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid education entry");
      return;
    }

    const nextItems = isNew
      ? [...education.items, parsed.data]
      : education.items.map((e) => (e.id === parsed.data.id ? parsed.data : e));
    updateContent("education", { ...education, items: nextItems });
    setEditing(null);
  };

  const duplicateItem = (item: EducationItem) => {
    const idx = education.items.findIndex((e) => e.id === item.id);
    const copy: EducationItem = {
      ...item,
      id: generateId(),
      degree: `${item.degree} (Copy)`,
      coursework: [...item.coursework],
    };
    const next = [...education.items];
    next.splice(idx + 1, 0, copy);
    updateContent("education", { ...education, items: next });
  };

  const deleteItem = (item: EducationItem) => {
    updateContent(
      "education",
      { ...education, items: education.items.filter((e) => e.id !== item.id) },
      { previous: education, description: `education "${item.degree}"` },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Education
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Education</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage degrees, academic periods, grades, and coursework chips.
          </p>
        </div>
        <Button type="button" className="rounded-full" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Education
        </Button>
      </div>

      <SortableList
        items={education.items}
        onReorder={(items) => updateContent("education", { ...education, items })}
        renderItem={(item, _idx, dragHandle) => (
          <SectionListCard
            dragHandle={dragHandle}
            visible={item.visible}
            onToggleVisible={() =>
              updateContent("education", {
                ...education,
                items: education.items.map((e) =>
                  e.id === item.id ? { ...e, visible: !e.visible } : e,
                ),
              })
            }
            onEdit={() => openEdit(item)}
            onDuplicate={() => duplicateItem(item)}
            onDelete={() => deleteItem(item)}
          >
            <EducationCard item={item} />
          </SectionListCard>
        )}
      />

      <ItemModal
        open={Boolean(editing)}
        title={isNew ? "Add Education" : "Edit Education"}
        onClose={() => setEditing(null)}
        onSave={saveItem}
        form={
          editing && (
            <div className="space-y-4">
              {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Degree *</label>
                <Input
                  value={editing.degree}
                  onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
                  placeholder="e.g. Bachelor of Computer Applications — Data Science"
                  className="rounded-lg"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Period</label>
                  <Input
                    value={editing.period}
                    onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                    placeholder="2024 – 2027"
                    className="rounded-lg"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Institution & Grade
                  </label>
                  <Input
                    value={editing.institution}
                    onChange={(e) => setEditing({ ...editing, institution: e.target.value })}
                    placeholder="University · CGPA: ..."
                    className="rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Relevant Coursework
                </label>
                <TagEditor
                  tags={editing.coursework}
                  onChange={(coursework) => setEditing({ ...editing, coursework })}
                  placeholder="Add coursework..."
                />
              </div>
            </div>
          )
        }
        preview={editing && <EducationCard item={editing} />}
      />
    </div>
  );
}
