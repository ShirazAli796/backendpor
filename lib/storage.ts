import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export type StoredFileResult = {
  provider: "local" | "s3" | "supabase";
  storageKey: string;
  size: number;
  mimeType: string;
};

export interface StorageDriver {
  save(file: File, folder?: string): Promise<StoredFileResult>;
  read(storageKey: string): Promise<Buffer>;
  delete(storageKey: string): Promise<void>;
}

const LOCAL_STORAGE_ROOT = path.join(process.cwd(), "storage", "documents");

function sanitizeSegment(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export class LocalStorageDriver implements StorageDriver {
  constructor(private readonly rootDir = LOCAL_STORAGE_ROOT) {}

  private resolveSafePath(storageKey: string): string {
    const resolvedRoot = path.resolve(this.rootDir);
    const resolvedTarget = path.resolve(resolvedRoot, storageKey);
    if (!resolvedTarget.startsWith(resolvedRoot + path.sep)) {
      throw new Error("Invalid storage key path");
    }
    return resolvedTarget;
  }

  async save(file: File, folder = "general"): Promise<StoredFileResult> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const now = new Date();
    const yyyy = String(now.getUTCFullYear());
    const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
    const uniqueId = crypto.randomUUID();
    const safeName = sanitizeSegment(file.name);

    const storageKey = path.posix.join(
      sanitizeSegment(folder),
      yyyy,
      mm,
      `${uniqueId}-${safeName}`,
    );

    const fullPath = this.resolveSafePath(storageKey);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);

    return {
      provider: "local",
      storageKey,
      size: buffer.byteLength,
      mimeType: file.type || "application/octet-stream",
    };
  }

  async read(storageKey: string): Promise<Buffer> {
    const fullPath = this.resolveSafePath(storageKey);
    return fs.readFile(fullPath);
  }

  async delete(storageKey: string): Promise<void> {
    const fullPath = this.resolveSafePath(storageKey);
    await fs.unlink(fullPath).catch(() => {});
  }
}


export function getStorageDriver(): StorageDriver {
  const provider = process.env.STORAGE_PROVIDER ?? "local";

  switch (provider) {
    case "local":
    default:
      return new LocalStorageDriver();
    // case "s3":
    //   return new S3StorageDriver(...);
    // case "supabase":
    //   return new SupabaseStorageDriver(...);
  }
}