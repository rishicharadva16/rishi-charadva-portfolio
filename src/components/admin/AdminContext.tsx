import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { CONTENT_FILES, type ContentKey, type PortfolioContentMap } from "@/content/schema";
import { listMediaFn, loadAllContentFn, publishContentFn } from "@/functions/content";
import type { MediaFileEntry } from "@/server/github-service";

export interface PendingUpload {
  path: string;
  url: string;
  base64: string;
  previewDataUrl: string;
  kind: "image" | "resume";
  size: number;
  name: string;
}

export interface ChangeSummaryItem {
  key: string;
  label: string;
  detail: string;
}

interface UndoSnapshot {
  key: ContentKey;
  previous: PortfolioContentMap[ContentKey];
  description: string;
}

export interface PublishResultState {
  commitUrl: string | null;
  message: string;
}

interface AdminContextValue {
  content: Partial<PortfolioContentMap>;
  baseline: Partial<PortfolioContentMap>;
  shas: Record<string, string>;
  dirty: Set<ContentKey>;
  loaded: boolean;
  loadError: string | null;
  mode: "local" | "github";
  media: MediaFileEntry[];
  pendingUploads: PendingUpload[];
  pendingDeletes: string[];
  publishing: boolean;
  conflictMessage: string | null;
  lastPublishResult: PublishResultState | null;
  undoSnapshot: UndoSnapshot | null;
  updateContent: <K extends ContentKey>(
    key: K,
    value: PortfolioContentMap[K],
    undoInfo?: { previous: PortfolioContentMap[K]; description: string },
  ) => void;
  stageUpload: (upload: PendingUpload) => void;
  unstageUpload: (path: string) => void;
  toggleDeleteMedia: (path: string) => void;
  resolvePreviewUrl: (url: string) => string;
  loadContent: (clearDraftFirst?: boolean) => Promise<void>;
  refreshMedia: () => Promise<void>;
  discardChanges: () => void;
  undoLastDelete: () => void;
  dismissUndo: () => void;
  getChangeSummary: () => ChangeSummaryItem[];
  hasPendingChanges: boolean;
  publish: (commitMessage?: string) => Promise<boolean>;
  clearConflict: () => void;
  clearPublishResult: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

const DRAFT_KEY = "admin_draft";

function saveDraftToStorage(
  content: Partial<PortfolioContentMap>,
  dirty: Set<ContentKey>,
  pendingDeletes: string[],
) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        content,
        dirty: Array.from(dirty),
        pendingDeletes,
      }),
    );
  } catch {
    /* ignore storage quota errors */
  }
}

function describeAreaChange(
  key: ContentKey,
  before: unknown,
  after: unknown,
): string {
  const b = before as Record<string, unknown> | undefined;
  const a = after as Record<string, unknown> | undefined;
  if (!b || !a) return "edited";

  const arrayField =
    key === "skills"
      ? "categories"
      : key === "sections"
        ? "order"
        : "items" in a
          ? "items"
          : null;

  if (arrayField && Array.isArray(b[arrayField]) && Array.isArray(a[arrayField])) {
    const bArr = b[arrayField] as Array<{ id?: string }>;
    const aArr = a[arrayField] as Array<{ id?: string }>;
    const bMap = new Map(bArr.map((item) => [item.id, JSON.stringify(item)]));
    const aMap = new Map(aArr.map((item) => [item.id, JSON.stringify(item)]));

    let added = 0;
    let removed = 0;
    let edited = 0;

    for (const [id, json] of aMap) {
      if (!bMap.has(id)) added++;
      else if (bMap.get(id) !== json) edited++;
    }
    for (const id of bMap.keys()) {
      if (!aMap.has(id)) removed++;
    }

    const parts: string[] = [];
    if (added > 0) parts.push(`${added} added`);
    if (edited > 0) parts.push(`${edited} edited`);
    if (removed > 0) parts.push(`${removed} deleted`);

    if (parts.length === 0) {
      const bOrder = bArr.map((x) => x.id).join(",");
      const aOrder = aArr.map((x) => x.id).join(",");
      if (bOrder !== aOrder) parts.push("reordered");
      else parts.push("updated");
    }
    return parts.join(", ");
  }

  return "edited";
}

const AREA_LABELS: Record<ContentKey, string> = {
  site: "Site & SEO",
  hero: "Hero",
  about: "About",
  skills: "Skills",
  projects: "Projects",
  education: "Education",
  experience: "Experience",
  certificates: "Certificates",
  contact: "Contact",
  sections: "Sections",
  theme: "Theme",
};

export function AdminProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Partial<PortfolioContentMap>>({});
  const [baseline, setBaseline] = useState<Partial<PortfolioContentMap>>({});
  const [shas, setShas] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState<Set<ContentKey>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mode, setMode] = useState<"local" | "github">("local");
  const [media, setMedia] = useState<MediaFileEntry[]>([]);
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [pendingDeletes, setPendingDeletes] = useState<string[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [lastPublishResult, setLastPublishResult] = useState<PublishResultState | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);

  const contentRef = useRef(content);
  const dirtyRef = useRef(dirty);
  const shasRef = useRef(shas);
  const uploadsRef = useRef(pendingUploads);
  const deletesRef = useRef(pendingDeletes);
  contentRef.current = content;
  dirtyRef.current = dirty;
  shasRef.current = shas;
  uploadsRef.current = pendingUploads;
  deletesRef.current = pendingDeletes;

  const refreshMedia = useCallback(async () => {
    try {
      const files = await listMediaFn();
      setMedia(files);
    } catch {
      /* ignore media fetch error if unauthenticated */
    }
  }, []);

  const loadContent = useCallback(
    async (clearDraftFirst = false) => {
      setLoadError(null);
      try {
        if (clearDraftFirst && typeof window !== "undefined") {
          localStorage.removeItem(DRAFT_KEY);
          setPendingUploads([]);
          setPendingDeletes([]);
        }

        const res = await loadAllContentFn();
        setMode(res.mode);

        const nextBaseline: Partial<PortfolioContentMap> = {};
        const nextContent: Partial<PortfolioContentMap> = {};
        const nextShas: Record<string, string> = {};

        let draftContent: Partial<PortfolioContentMap> = {};
        let draftDirty = new Set<ContentKey>();
        let draftDeletes: string[] = [];

        if (!clearDraftFirst && typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem(DRAFT_KEY);
            if (raw) {
              const parsed = JSON.parse(raw) as {
                content?: Partial<PortfolioContentMap>;
                dirty?: ContentKey[];
                pendingDeletes?: string[];
              };
              draftContent = parsed.content ?? {};
              draftDirty = new Set(parsed.dirty ?? []);
              draftDeletes = parsed.pendingDeletes ?? [];
            }
          } catch {
            /* ignore */
          }
        }

        for (const key of Object.keys(CONTENT_FILES) as ContentKey[]) {
          const entry = res.data[key];
          if (!entry) continue;
          nextShas[key] = entry.sha;
          (nextBaseline as Record<string, unknown>)[key] = entry.content;
          if (draftDirty.has(key) && draftContent[key]) {
            (nextContent as Record<string, unknown>)[key] = draftContent[key];
          } else {
            (nextContent as Record<string, unknown>)[key] = entry.content;
          }
        }

        setBaseline(nextBaseline);
        setContent(nextContent);
        setShas(nextShas);
        setDirty(draftDirty);
        setPendingDeletes(draftDeletes);
        setConflictMessage(null);
        setLoaded(true);

        await refreshMedia();
      } catch (error) {
        const msg = error instanceof Error ? error.message : "Failed to load content";
        setLoadError(msg);
        toast.error(msg);
      }
    },
    [refreshMedia],
  );

  useEffect(() => {
    void loadContent(false);
  }, [loadContent]);

  const updateContent = useCallback(
    <K extends ContentKey>(
      key: K,
      value: PortfolioContentMap[K],
      undoInfo?: { previous: PortfolioContentMap[K]; description: string },
    ) => {
      if (undoInfo) {
        setUndoSnapshot({
          key,
          previous: undoInfo.previous,
          description: undoInfo.description,
        });
      }
      setContent((prev) => {
        const next = { ...prev, [key]: value };
        setDirty((prevDirty) => {
          const nextDirty = new Set(prevDirty).add(key);
          saveDraftToStorage(next, nextDirty, deletesRef.current);
          return nextDirty;
        });
        return next;
      });
    },
    [],
  );

  const stageUpload = useCallback((upload: PendingUpload) => {
    setPendingUploads((prev) => [...prev.filter((u) => u.path !== upload.path), upload]);
    setPendingDeletes((prev) => prev.filter((p) => p !== upload.path));
  }, []);

  const unstageUpload = useCallback((path: string) => {
    setPendingUploads((prev) => prev.filter((u) => u.path !== path));
  }, []);

  const toggleDeleteMedia = useCallback((path: string) => {
    setPendingDeletes((prev) => {
      const next = prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path];
      saveDraftToStorage(contentRef.current, dirtyRef.current, next);
      return next;
    });
  }, []);

  const resolvePreviewUrl = useCallback(
    (url: string): string => {
      const match = pendingUploads.find((u) => u.url === url);
      return match ? match.previewDataUrl : url;
    },
    [pendingUploads],
  );

  const discardChanges = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(DRAFT_KEY);
    }
    setDirty(new Set());
    setPendingUploads([]);
    setPendingDeletes([]);
    setUndoSnapshot(null);
    setConflictMessage(null);
    void loadContent(true);
    toast.info("Unsaved draft discarded");
  }, [loadContent]);

  const undoLastDelete = useCallback(() => {
    if (!undoSnapshot) return;
    const { key, previous, description } = undoSnapshot;
    setUndoSnapshot(null);
    updateContent(key, previous);
    toast.success(`Restored: ${description}`);
  }, [undoSnapshot, updateContent]);

  const dismissUndo = useCallback(() => {
    setUndoSnapshot(null);
  }, []);

  const getChangeSummary = useCallback((): ChangeSummaryItem[] => {
    const items: ChangeSummaryItem[] = [];
    for (const key of dirty) {
      items.push({
        key,
        label: AREA_LABELS[key] || key,
        detail: describeAreaChange(key, baseline[key], content[key]),
      });
    }
    if (pendingUploads.length > 0) {
      items.push({
        key: "uploads",
        label: "Media uploads",
        detail: `${pendingUploads.length} file${pendingUploads.length === 1 ? "" : "s"}`,
      });
    }
    if (pendingDeletes.length > 0) {
      items.push({
        key: "deletes",
        label: "Media deletions",
        detail: `${pendingDeletes.length} file${pendingDeletes.length === 1 ? "" : "s"}`,
      });
    }
    return items;
  }, [dirty, baseline, content, pendingUploads.length, pendingDeletes.length]);

  const hasPendingChanges =
    dirty.size > 0 || pendingUploads.length > 0 || pendingDeletes.length > 0;

  const publish = useCallback(
    async (commitMessage?: string): Promise<boolean> => {
      const currentDirty = dirtyRef.current;
      const currentContent = contentRef.current;
      const currentUploads = uploadsRef.current;
      const currentDeletes = deletesRef.current;

      if (
        currentDirty.size === 0 &&
        currentUploads.length === 0 &&
        currentDeletes.length === 0
      ) {
        toast.info("No changes to publish");
        return false;
      }

      setPublishing(true);
      setConflictMessage(null);

      try {
        const files = [
          ...Array.from(currentDirty).map((key) => ({
            path: CONTENT_FILES[key],
            content: `${JSON.stringify(currentContent[key], null, 2)}\n`,
            encoding: "utf-8" as const,
          })),
          ...currentUploads.map((u) => ({
            path: u.path,
            content: u.base64,
            encoding: "base64" as const,
          })),
        ];

        const expectedShas: Record<string, string> = {};
        for (const key of currentDirty) {
          if (shasRef.current[key]) {
            expectedShas[key] = shasRef.current[key];
          }
        }

        const areaNames = Array.from(currentDirty);
        if (currentUploads.length > 0 || currentDeletes.length > 0) {
          areaNames.push("media");
        }
        const message = commitMessage?.trim() || `admin: update ${areaNames.join(", ")}`;

        const result = await publishContentFn({
          data: {
            files,
            deletePaths: currentDeletes,
            expectedShas,
            message,
          },
        });

        if (typeof window !== "undefined") {
          localStorage.removeItem(DRAFT_KEY);
        }
        setDirty(new Set());
        setPendingUploads([]);
        setPendingDeletes([]);
        setUndoSnapshot(null);
        setLastPublishResult({
          commitUrl: result.commitUrl,
          message: result.message,
        });

        toast.success(result.message, { duration: 6000 });
        await loadContent(true);
        return true;
      } catch (error) {
        const msg = error instanceof Error ? error.message : "Publish failed";
        if (msg.startsWith("CONFLICT:")) {
          setConflictMessage(msg.replace(/^CONFLICT:\s*/, ""));
          toast.error("Conflict detected on GitHub");
        } else {
          toast.error(msg);
        }
        return false;
      } finally {
        setPublishing(false);
      }
    },
    [loadContent],
  );

  return (
    <AdminContext.Provider
      value={{
        content,
        baseline,
        shas,
        dirty,
        loaded,
        loadError,
        mode,
        media,
        pendingUploads,
        pendingDeletes,
        publishing,
        conflictMessage,
        lastPublishResult,
        undoSnapshot,
        updateContent,
        stageUpload,
        unstageUpload,
        toggleDeleteMedia,
        resolvePreviewUrl,
        loadContent,
        refreshMedia,
        discardChanges,
        undoLastDelete,
        dismissUndo,
        getChangeSummary,
        hasPendingChanges,
        publish,
        clearConflict: () => setConflictMessage(null),
        clearPublishResult: () => setLastPublishResult(null),
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
