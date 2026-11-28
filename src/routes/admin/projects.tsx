import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ItemModal } from "@/components/admin/ItemModal";
import { SectionListCard } from "@/components/admin/SectionListCard";
import { SortableList } from "@/components/admin/SortableList";
import { TagEditor } from "@/components/admin/TagEditor";
import { ProjectCard } from "@/components/portfolio/Projects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { projectSchema, type Project } from "@/content/schema";
import { generateId } from "@/lib/content";

export const Route = createFileRoute("/admin/projects")({
  component: ProjectsEditor,
});

function ProjectsEditor() {
  const { content, updateContent, resolvePreviewUrl } = useAdmin();
  const projects = content.projects;

  const [editing, setEditing] = useState<Project | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!projects) return null;

  const openNew = () => {
    setFormError(null);
    setIsNew(true);
    setEditing({
      id: generateId(),
      image: "/uploads/project-1.jpg",
      name: "",
      description: "",
      tech: [],
      github: "#",
      demo: "",
      visible: true,
    });
  };

  const openEdit = (project: Project) => {
    setFormError(null);
    setIsNew(false);
    setEditing({ ...project, tech: [...project.tech], demo: project.demo ?? "" });
  };

  const saveProject = () => {
    if (!editing) return;
    const parsed = projectSchema.safeParse(editing);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid project");
      return;
    }

    const nextItems = isNew
      ? [...projects.items, parsed.data]
      : projects.items.map((p) => (p.id === parsed.data.id ? parsed.data : p));
    updateContent("projects", { ...projects, items: nextItems });
    setEditing(null);
  };

  const duplicateProject = (project: Project) => {
    const idx = projects.items.findIndex((p) => p.id === project.id);
    const copy: Project = {
      ...project,
      id: generateId(),
      name: `${project.name} (Copy)`,
      tech: [...project.tech],
    };
    const next = [...projects.items];
    next.splice(idx + 1, 0, copy);
    updateContent("projects", { ...projects, items: next });
  };

  const deleteProject = (project: Project) => {
    updateContent(
      "projects",
      { ...projects, items: projects.items.filter((p) => p.id !== project.id) },
      { previous: projects, description: `project "${project.name}"` },
    );
  };

  const withPreviewImage = (p: Project): Project => ({
    ...p,
    image: resolvePreviewUrl(p.image),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Projects
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add, duplicate, reorder, hide, or edit project cards.
          </p>
        </div>
        <Button type="button" className="rounded-full" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      <SortableList
        items={projects.items}
        onReorder={(items) => updateContent("projects", { ...projects, items })}
        className="space-y-6"
        renderItem={(proj, idx, dragHandle) => (
          <SectionListCard
            dragHandle={dragHandle}
            visible={proj.visible}
            onToggleVisible={() =>
              updateContent("projects", {
                ...projects,
                items: projects.items.map((p) =>
                  p.id === proj.id ? { ...p, visible: !p.visible } : p,
                ),
              })
            }
            onEdit={() => openEdit(proj)}
            onDuplicate={() => duplicateProject(proj)}
            onDelete={() => deleteProject(proj)}
          >
            <ProjectCard project={withPreviewImage(proj)} index={idx} />
          </SectionListCard>
        )}
      />

      <ItemModal
        open={Boolean(editing)}
        title={isNew ? "Add Project" : "Edit Project"}
        wide
        onClose={() => setEditing(null)}
        onSave={saveProject}
        form={
          editing && (
            <div className="space-y-4">
              {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Project Name *
                </label>
                <Input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="e.g. Student Performance Predictor"
                  className="rounded-lg"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Description
                </label>
                <Textarea
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  rows={3}
                  className="rounded-lg"
                />
              </div>
              <ImageUploader
                label="Cover Image"
                value={editing.image}
                onChange={(image) => setEditing({ ...editing, image })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    GitHub URL
                  </label>
                  <Input
                    value={editing.github}
                    onChange={(e) => setEditing({ ...editing, github: e.target.value })}
                    placeholder="https://github.com/..."
                    className="rounded-lg"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Live Demo URL (optional)
                  </label>
                  <Input
                    value={editing.demo ?? ""}
                    onChange={(e) => setEditing({ ...editing, demo: e.target.value })}
                    placeholder="https://..."
                    className="rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Tech Stack
                </label>
                <TagEditor
                  tags={editing.tech}
                  onChange={(tech) => setEditing({ ...editing, tech })}
                  placeholder="Add technology..."
                  variant="accent"
                />
              </div>
            </div>
          )
        }
        preview={editing && <ProjectCard project={withPreviewImage(editing)} />}
      />
    </div>
  );
}
