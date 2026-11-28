import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { IconPicker } from "@/components/admin/IconPicker";
import { ItemModal } from "@/components/admin/ItemModal";
import { SectionListCard } from "@/components/admin/SectionListCard";
import { SortableList } from "@/components/admin/SortableList";
import { TagEditor } from "@/components/admin/TagEditor";
import { SkillCategoryCard } from "@/components/portfolio/Skills";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { skillCategorySchema, type SkillCategory } from "@/content/schema";
import { generateId } from "@/lib/content";

export const Route = createFileRoute("/admin/skills")({
  component: SkillsEditor,
});

function SkillsEditor() {
  const { content, updateContent } = useAdmin();
  const skills = content.skills;

  const [editing, setEditing] = useState<SkillCategory | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!skills) return null;

  const openNew = () => {
    setFormError(null);
    setIsNew(true);
    setEditing({
      id: generateId(),
      icon: "Code2",
      title: "",
      skills: [],
      visible: true,
    });
  };

  const openEdit = (cat: SkillCategory) => {
    setFormError(null);
    setIsNew(false);
    setEditing({ ...cat, skills: [...cat.skills] });
  };

  const saveCategory = () => {
    if (!editing) return;
    const parsed = skillCategorySchema.safeParse(editing);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid category");
      return;
    }

    const nextCategories = isNew
      ? [...skills.categories, parsed.data]
      : skills.categories.map((c) => (c.id === parsed.data.id ? parsed.data : c));
    updateContent("skills", { ...skills, categories: nextCategories });
    setEditing(null);
  };

  const duplicateCategory = (cat: SkillCategory) => {
    const idx = skills.categories.findIndex((c) => c.id === cat.id);
    const copy: SkillCategory = {
      ...cat,
      id: generateId(),
      title: `${cat.title} (Copy)`,
      skills: [...cat.skills],
    };
    const next = [...skills.categories];
    next.splice(idx + 1, 0, copy);
    updateContent("skills", { ...skills, categories: next });
  };

  const deleteCategory = (cat: SkillCategory) => {
    updateContent(
      "skills",
      { ...skills, categories: skills.categories.filter((c) => c.id !== cat.id) },
      { previous: skills, description: `skill category "${cat.title}"` },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Skills
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Skill Categories</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag to reorder cards, or click Edit to modify chips and icons.
          </p>
        </div>
        <Button type="button" className="rounded-full" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      <SortableList
        items={skills.categories}
        onReorder={(categories) => updateContent("skills", { ...skills, categories })}
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        renderItem={(cat, _idx, dragHandle) => (
          <SectionListCard
            dragHandle={dragHandle}
            visible={cat.visible}
            onToggleVisible={() =>
              updateContent("skills", {
                ...skills,
                categories: skills.categories.map((c) =>
                  c.id === cat.id ? { ...c, visible: !c.visible } : c,
                ),
              })
            }
            onEdit={() => openEdit(cat)}
            onDuplicate={() => duplicateCategory(cat)}
            onDelete={() => deleteCategory(cat)}
          >
            <SkillCategoryCard category={cat} />
          </SectionListCard>
        )}
      />

      <ItemModal
        open={Boolean(editing)}
        title={isNew ? "Add Skill Category" : "Edit Skill Category"}
        onClose={() => setEditing(null)}
        onSave={saveCategory}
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
                <label className="mb-1.5 block text-sm font-medium text-foreground">Title *</label>
                <Input
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g. Programming"
                  className="rounded-lg"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Skills</label>
                <TagEditor
                  tags={editing.skills}
                  onChange={(next) => setEditing({ ...editing, skills: next })}
                  placeholder="Add skill chip..."
                />
              </div>
            </div>
          )
        }
        preview={editing && <SkillCategoryCard category={editing} />}
      />
    </div>
  );
}
