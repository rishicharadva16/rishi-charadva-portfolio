import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { IconPicker } from "@/components/admin/IconPicker";
import { ItemModal } from "@/components/admin/ItemModal";
import { SectionListCard } from "@/components/admin/SectionListCard";
import { SortableList } from "@/components/admin/SortableList";
import { ContactInfoRow } from "@/components/portfolio/Contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { contactItemSchema, type ContactItem } from "@/content/schema";
import { generateId } from "@/lib/content";

export const Route = createFileRoute("/admin/contact")({
  component: ContactEditor,
});

function ContactEditor() {
  const { content, updateContent } = useAdmin();
  const contact = content.contact;

  const [editing, setEditing] = useState<ContactItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!contact) return null;

  const openNew = () => {
    setFormError(null);
    setIsNew(true);
    setEditing({
      id: generateId(),
      icon: "Mail",
      label: "",
      value: "",
      href: "",
      visible: true,
    });
  };

  const openEdit = (item: ContactItem) => {
    setFormError(null);
    setIsNew(false);
    setEditing({ ...item });
  };

  const saveItem = () => {
    if (!editing) return;
    const parsed = contactItemSchema.safeParse(editing);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid contact row");
      return;
    }

    const nextItems = isNew
      ? [...contact.items, parsed.data]
      : contact.items.map((c) => (c.id === parsed.data.id ? parsed.data : c));
    updateContent("contact", { ...contact, items: nextItems });
    setEditing(null);
  };

  const duplicateItem = (item: ContactItem) => {
    const idx = contact.items.findIndex((c) => c.id === item.id);
    const copy: ContactItem = {
      ...item,
      id: generateId(),
      label: `${item.label} (Copy)`,
    };
    const next = [...contact.items];
    next.splice(idx + 1, 0, copy);
    updateContent("contact", { ...contact, items: next });
  };

  const deleteItem = (item: ContactItem) => {
    updateContent(
      "contact",
      { ...contact, items: contact.items.filter((c) => c.id !== item.id) },
      { previous: contact, description: `contact row "${item.label}"` },
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Contact
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Contact Section</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit contact details, links, and an optional form submission endpoint.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-background p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Info Card & Form Endpoint</h2>
        <div className="grid gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Card Heading
            </label>
            <Input
              value={contact.heading}
              onChange={(e) => updateContent("contact", { ...contact, heading: e.target.value })}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Card Description
            </label>
            <Textarea
              value={contact.description}
              onChange={(e) =>
                updateContent("contact", { ...contact, description: e.target.value })
              }
              rows={2}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Form Endpoint URL (optional — e.g. Formspree)
            </label>
            <Input
              value={contact.formEndpoint ?? ""}
              onChange={(e) =>
                updateContent("contact", { ...contact, formEndpoint: e.target.value })
              }
              placeholder="https://formspree.io/f/your-id (leave blank for demo toast)"
              className="rounded-lg"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              When set, the contact form sends a JSON POST request (`name`, `email`, `subject`,
              `message`) to this URL.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Contact Info Rows</h2>
            <p className="text-xs text-muted-foreground">Drag handles to reorder rows.</p>
          </div>
          <Button type="button" size="sm" className="rounded-full" onClick={openNew}>
            <Plus className="h-4 w-4" />
            Add Row
          </Button>
        </div>

        <SortableList
          items={contact.items}
          onReorder={(items) => updateContent("contact", { ...contact, items })}
          className="grid gap-4 sm:grid-cols-2"
          renderItem={(item, _idx, dragHandle) => (
            <SectionListCard
              dragHandle={dragHandle}
              visible={item.visible}
              onToggleVisible={() =>
                updateContent("contact", {
                  ...contact,
                  items: contact.items.map((c) =>
                    c.id === item.id ? { ...c, visible: !c.visible } : c,
                  ),
                })
              }
              onEdit={() => openEdit(item)}
              onDuplicate={() => duplicateItem(item)}
              onDelete={() => deleteItem(item)}
            >
              <ContactInfoRow item={item} />
            </SectionListCard>
          )}
        />
      </section>

      <ItemModal
        open={Boolean(editing)}
        title={isNew ? "Add Contact Row" : "Edit Contact Row"}
        onClose={() => setEditing(null)}
        onSave={saveItem}
        form={
          editing && (
            <div className="space-y-4">
              {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Icon</label>
                  <IconPicker
                    value={editing.icon}
                    onChange={(icon) => setEditing({ ...editing, icon })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Label *
                  </label>
                  <Input
                    value={editing.label}
                    onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                    placeholder="e.g. Email"
                    className="rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Display Value *
                </label>
                <Input
                  value={editing.value}
                  onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                  placeholder="e.g. rishisoni1607@gmail.com"
                  className="rounded-lg"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Link URL (leave empty for non-clickable row)
                </label>
                <Input
                  value={editing.href}
                  onChange={(e) => setEditing({ ...editing, href: e.target.value })}
                  placeholder="mailto:... or https://..."
                  className="rounded-lg"
                />
              </div>
            </div>
          )
        }
        preview={editing && <ContactInfoRow item={editing} />}
      />
    </div>
  );
}
