import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { SortableList } from "@/components/admin/SortableList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SectionEntry } from "@/content/schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/sections")({
  component: SectionsEditor,
});

function SectionsEditor() {
  const { content, updateContent } = useAdmin();
  const sections = content.sections;
  if (!sections) return null;

  const updateEntry = (id: string, updates: Partial<SectionEntry>) => {
    updateContent("sections", {
      ...sections,
      order: sections.order.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Layout & Headings
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Sections Order & Visibility
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Drag to reorder page sections, toggle visibility, and customize navbar labels and section
          headings. Visible sections automatically populate the public navbar.
        </p>
      </div>

      <SortableList
        items={sections.order}
        onReorder={(order) => updateContent("sections", { ...sections, order })}
        renderItem={(entry, _idx, dragHandle) => (
          <div
            className={cn(
              "rounded-2xl border border-border bg-background p-6 shadow-sm transition",
              !entry.visible && "opacity-60",
            )}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {dragHandle}
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold capitalize text-foreground">
                      {entry.id}
                    </h2>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {entry.component}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => updateEntry(entry.id, { visible: !entry.visible })}
              >
                {entry.visible ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide Section
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5 text-accent" />
                    Show Section
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Navbar Link Label
                </label>
                <Input
                  value={entry.navLabel}
                  onChange={(e) => updateEntry(entry.id, { navLabel: e.target.value })}
                  className="rounded-lg"
                />
              </div>

              {entry.heading && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">
                        Eyebrow
                      </label>
                      <Input
                        value={entry.heading.eyebrow}
                        onChange={(e) =>
                          updateEntry(entry.id, {
                            heading: { ...entry.heading!, eyebrow: e.target.value },
                          })
                        }
                        className="rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">
                        Section Title
                      </label>
                      <Input
                        value={entry.heading.title}
                        onChange={(e) =>
                          updateEntry(entry.id, {
                            heading: { ...entry.heading!, title: e.target.value },
                          })
                        }
                        className="rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Section Description (optional)
                    </label>
                    <Textarea
                      value={entry.heading.description}
                      onChange={(e) =>
                        updateEntry(entry.id, {
                          heading: { ...entry.heading!, description: e.target.value },
                        })
                      }
                      rows={2}
                      className="rounded-lg"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      />
    </div>
  );
}
