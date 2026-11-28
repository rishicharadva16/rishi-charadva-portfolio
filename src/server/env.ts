let cachedDotEnv: Record<string, string> | null = null;

function parseDotEnv(raw: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

async function loadLocalEnvFiles(): Promise<Record<string, string>> {
  if (cachedDotEnv) return cachedDotEnv;
  const merged: Record<string, string> = {};
  try {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    for (const filename of [".env", ".env.local"]) {
      try {
        const raw = await readFile(join(process.cwd(), filename), "utf-8");
        Object.assign(merged, parseDotEnv(raw));
      } catch {
        /* file may not exist */
      }
    }
  } catch {
    /* non-node runtime */
  }
  cachedDotEnv = merged;
  return merged;
}

/** Read a server environment variable, falling back to local .env / .env.local in dev. */
export async function getServerEnv(key: string): Promise<string> {
  const fromProcess = process.env[key];
  if (fromProcess !== undefined && fromProcess !== "") {
    return fromProcess;
  }
  const fromFile = await loadLocalEnvFiles();
  return fromFile[key] ?? "";
}
