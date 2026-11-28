import {
  CONTENT_FILES,
  CONTENT_SCHEMAS,
  type ContentKey,
  type PortfolioContentMap,
} from "@/content/schema";
import { getServerEnv } from "./env";

async function isLocalMode(): Promise<boolean> {
  return !(await getServerEnv("GITHUB_TOKEN"));
}

async function githubHeaders(): Promise<HeadersInit> {
  const token = await getServerEnv("GITHUB_TOKEN");
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

async function githubApiBase(): Promise<string> {
  const repo = await getServerEnv("GITHUB_REPO");
  if (!repo) {
    throw new Error("GITHUB_REPO is not configured on the server");
  }
  return `https://api.github.com/repos/${repo}`;
}

function decodeBase64Utf8(base64: string): string {
  const clean = base64.replace(/\s+/g, "");
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
}

interface GitHubContentsItem {
  name: string;
  path: string;
  sha: string;
  size: number;
  type: "file" | "dir";
  content?: string;
}

async function readGitHubFile(path: string): Promise<{ content: string; sha: string }> {
  const branch = (await getServerEnv("GITHUB_BRANCH")) || "main";
  const base = await githubApiBase();
  const res = await fetch(`${base}/contents/${path}?ref=${branch}`, {
    headers: await githubHeaders(),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub read failed (${res.status}) for ${path}: ${text}`);
  }
  const data = (await res.json()) as GitHubContentsItem;
  if (!data.content) {
    throw new Error(`GitHub returned empty content for ${path}`);
  }
  return { content: decodeBase64Utf8(data.content), sha: data.sha };
}

async function readLocalFile(path: string): Promise<{ content: string; sha: string }> {
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const content = await readFile(join(process.cwd(), path), "utf-8");
  return { content, sha: "local" };
}

async function writeLocalFile(
  path: string,
  content: string,
  encoding: "utf-8" | "base64",
): Promise<void> {
  const { writeFile, mkdir } = await import("node:fs/promises");
  const { join, dirname } = await import("node:path");
  const fullPath = join(process.cwd(), path);
  await mkdir(dirname(fullPath), { recursive: true });
  if (encoding === "base64") {
    await writeFile(fullPath, Buffer.from(content, "base64"));
  } else {
    await writeFile(fullPath, content, "utf-8");
  }
}

async function deleteLocalFile(path: string): Promise<void> {
  const { unlink } = await import("node:fs/promises");
  const { join } = await import("node:path");
  try {
    await unlink(join(process.cwd(), path));
  } catch {
    /* ignore missing file */
  }
}

export type LoadedContentEntry<K extends ContentKey> = {
  content: PortfolioContentMap[K];
  sha: string;
};

export type LoadedAllContent = {
  [K in ContentKey]: LoadedContentEntry<K>;
};

export async function loadSingleContent<K extends ContentKey>(
  key: K,
): Promise<LoadedContentEntry<K>> {
  const path = CONTENT_FILES[key];
  const raw = (await isLocalMode()) ? await readLocalFile(path) : await readGitHubFile(path);
  const parsed = CONTENT_SCHEMAS[key].parse(JSON.parse(raw.content)) as PortfolioContentMap[K];
  return { content: parsed, sha: raw.sha };
}

export async function loadAllContent(): Promise<{
  data: LoadedAllContent;
  mode: "local" | "github";
}> {
  const local = await isLocalMode();
  const keys = Object.keys(CONTENT_FILES) as ContentKey[];
  const entries = await Promise.all(
    keys.map(async (key) => {
      const entry = await loadSingleContent(key);
      return [key, entry] as const;
    }),
  );
  const data = Object.fromEntries(entries) as LoadedAllContent;
  return { data, mode: local ? "local" : "github" };
}

export interface PublishFileInput {
  path: string;
  content: string;
  encoding?: "utf-8" | "base64";
}

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif)$/i;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;

function validateSafePublishFile(file: PublishFileInput): {
  path: string;
  content: string;
  encoding: "utf-8" | "base64";
} {
  if (file.path.includes("..") || file.path.startsWith("/")) {
    throw new Error(`Invalid file path: ${file.path}`);
  }

  // Content JSON file
  const matchedKey = (Object.keys(CONTENT_FILES) as ContentKey[]).find(
    (k) => CONTENT_FILES[k] === file.path,
  );
  if (matchedKey) {
    const parsedJson = JSON.parse(file.content);
    const validated = CONTENT_SCHEMAS[matchedKey].parse(parsedJson);
    return {
      path: file.path,
      content: `${JSON.stringify(validated, null, 2)}\n`,
      encoding: "utf-8",
    };
  }

  // Resume PDF
  if (file.path === "public/rishi-charadva-resume.pdf") {
    const encoding = file.encoding ?? "base64";
    const approxBytes = (file.content.length * 3) / 4;
    if (approxBytes > MAX_PDF_BYTES) {
      throw new Error("Resume PDF exceeds 10 MB limit");
    }
    return { path: file.path, content: file.content, encoding };
  }

  // Uploaded image inside public/uploads/<filename>
  if (file.path.startsWith("public/uploads/")) {
    const filename = file.path.slice("public/uploads/".length);
    if (!filename || filename.includes("/") || !IMAGE_EXT_RE.test(filename)) {
      throw new Error(`Invalid upload filename: ${filename}`);
    }
    const encoding = file.encoding ?? "base64";
    const approxBytes = (file.content.length * 3) / 4;
    if (approxBytes > MAX_IMAGE_BYTES) {
      throw new Error(`Image ${filename} exceeds 5 MB limit`);
    }
    return { path: file.path, content: file.content, encoding };
  }

  throw new Error(`File path not permitted: ${file.path}`);
}

function validateDeletePath(path: string): string {
  if (path.includes("..") || !path.startsWith("public/uploads/")) {
    throw new Error(`Cannot delete path: ${path}`);
  }
  const filename = path.slice("public/uploads/".length);
  if (!filename || filename.includes("/")) {
    throw new Error(`Invalid delete filename: ${path}`);
  }
  return path;
}

async function createGitHubBlob(
  content: string,
  encoding: "utf-8" | "base64",
): Promise<string> {
  const base = await githubApiBase();
  const res = await fetch(`${base}/git/blobs`, {
    method: "POST",
    headers: await githubHeaders(),
    body: JSON.stringify({ content, encoding }),
  });
  if (!res.ok) {
    throw new Error(`Failed to create GitHub blob (${res.status})`);
  }
  const data = (await res.json()) as { sha: string };
  return data.sha;
}

export async function publishChanges(input: {
  files: PublishFileInput[];
  deletePaths?: string[];
  expectedShas?: Record<string, string>;
  message: string;
}): Promise<{
  success: boolean;
  commitUrl: string | null;
  message: string;
}> {
  const validatedFiles = input.files.map(validateSafePublishFile);
  const validatedDeletes = (input.deletePaths ?? []).map(validateDeletePath);

  if (validatedFiles.length === 0 && validatedDeletes.length === 0) {
    throw new Error("No files to publish");
  }

  if (await isLocalMode()) {
    for (const file of validatedFiles) {
      await writeLocalFile(file.path, file.content, file.encoding);
    }
    for (const path of validatedDeletes) {
      await deleteLocalFile(path);
    }
    return {
      success: true,
      commitUrl: null,
      message: "Saved locally to disk (GITHUB_TOKEN not set — running in local dev mode).",
    };
  }

  // Conflict check for modified JSON content files
  const expectedShas = input.expectedShas ?? {};
  for (const file of validatedFiles) {
    const matchedKey = (Object.keys(CONTENT_FILES) as ContentKey[]).find(
      (k) => CONTENT_FILES[k] === file.path,
    );
    if (matchedKey && expectedShas[matchedKey]) {
      const current = await readGitHubFile(file.path);
      if (current.sha !== expectedShas[matchedKey]) {
        throw new Error(
          `CONFLICT: ${file.path} changed on GitHub since you loaded the editor. Click "Reload latest" before publishing.`,
        );
      }
    }
  }

  const branch = (await getServerEnv("GITHUB_BRANCH")) || "main";
  const base = await githubApiBase();
  const headers = await githubHeaders();
  const refRes = await fetch(`${base}/git/ref/heads/${branch}`, {
    headers,
  });
  if (!refRes.ok) throw new Error(`Failed to read branch ref (${refRes.status})`);
  const refData = (await refRes.json()) as { object: { sha: string } };
  const parentCommitSha = refData.object.sha;

  const commitRes = await fetch(`${base}/git/commits/${parentCommitSha}`, {
    headers,
  });
  if (!commitRes.ok) throw new Error(`Failed to read commit (${commitRes.status})`);
  const commitData = (await commitRes.json()) as { tree: { sha: string } };
  const baseTreeSha = commitData.tree.sha;

  const treeEntries: Array<{
    path: string;
    mode: string;
    type: "blob";
    sha: string | null;
  }> = [];

  for (const file of validatedFiles) {
    const blobSha = await createGitHubBlob(file.content, file.encoding);
    treeEntries.push({
      path: file.path,
      mode: "100644",
      type: "blob",
      sha: blobSha,
    });
  }

  for (const delPath of validatedDeletes) {
    treeEntries.push({
      path: delPath,
      mode: "100644",
      type: "blob",
      sha: null,
    });
  }

  const treeRes = await fetch(`${base}/git/trees`, {
    method: "POST",
    headers,
    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeEntries }),
  });
  if (!treeRes.ok) throw new Error(`Failed to create GitHub tree (${treeRes.status})`);
  const treeData = (await treeRes.json()) as { sha: string };

  const newCommitRes = await fetch(`${base}/git/commits`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      message: input.message || "admin: update portfolio content",
      tree: treeData.sha,
      parents: [parentCommitSha],
    }),
  });
  if (!newCommitRes.ok) throw new Error(`Failed to create commit (${newCommitRes.status})`);
  const newCommitData = (await newCommitRes.json()) as { sha: string; html_url: string };

  const updateRefRes = await fetch(`${base}/git/refs/heads/${branch}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ sha: newCommitData.sha }),
  });
  if (!updateRefRes.ok) throw new Error(`Failed to update branch ref (${updateRefRes.status})`);

  return {
    success: true,
    commitUrl: newCommitData.html_url,
    message: "Published! Vercel is deploying — the live site updates in about a minute.",
  };
}

export interface MediaFileEntry {
  name: string;
  path: string;
  url: string;
  size: number;
  kind: "image" | "resume";
}

export async function listMediaFiles(): Promise<MediaFileEntry[]> {
  const results: MediaFileEntry[] = [];

  if (await isLocalMode()) {
    const { readdir, stat } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const uploadsDir = join(process.cwd(), "public/uploads");
    try {
      const files = await readdir(uploadsDir);
      for (const name of files) {
        if (!IMAGE_EXT_RE.test(name)) continue;
        const info = await stat(join(uploadsDir, name));
        if (info.isFile()) {
          results.push({
            name,
            path: `public/uploads/${name}`,
            url: `/uploads/${name}`,
            size: info.size,
            kind: "image",
          });
        }
      }
    } catch {
      /* public/uploads may not exist yet */
    }
    try {
      const resumeInfo = await stat(join(process.cwd(), "public/rishi-charadva-resume.pdf"));
      if (resumeInfo.isFile()) {
        results.push({
          name: "rishi-charadva-resume.pdf",
          path: "public/rishi-charadva-resume.pdf",
          url: "/rishi-charadva-resume.pdf",
          size: resumeInfo.size,
          kind: "resume",
        });
      }
    } catch {
      /* ignore */
    }
    return results;
  }

  const branch = (await getServerEnv("GITHUB_BRANCH")) || "main";
  const base = await githubApiBase();
  const headers = await githubHeaders();
  const uploadsRes = await fetch(`${base}/contents/public/uploads?ref=${branch}`, {
    headers,
  });
  if (uploadsRes.ok) {
    const items = (await uploadsRes.json()) as GitHubContentsItem[];
    if (Array.isArray(items)) {
      for (const item of items) {
        if (item.type === "file" && IMAGE_EXT_RE.test(item.name)) {
          results.push({
            name: item.name,
            path: item.path,
            url: `/uploads/${item.name}`,
            size: item.size,
            kind: "image",
          });
        }
      }
    }
  }

  const resumeRes = await fetch(
    `${base}/contents/public/rishi-charadva-resume.pdf?ref=${branch}`,
    { headers },
  );
  if (resumeRes.ok) {
    const resumeItem = (await resumeRes.json()) as GitHubContentsItem;
    results.push({
      name: resumeItem.name,
      path: resumeItem.path,
      url: "/rishi-charadva-resume.pdf",
      size: resumeItem.size,
      kind: "resume",
    });
  }

  return results;
}
