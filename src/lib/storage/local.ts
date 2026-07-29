import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";
import type { StorageProvider, StoredFile } from "./types";

const STORAGE_PATH = process.env.STORAGE_PATH || "./uploads";

export class LocalStorageProvider implements StorageProvider {
  private basePath: string;

  constructor(basePath?: string) {
    this.basePath = path.resolve(basePath || STORAGE_PATH);
  }

  async ensureDir(): Promise<void> {
    await fs.mkdir(this.basePath, { recursive: true });
  }

  async save(
    buffer: Buffer,
    originalName: string,
    mimeType: string
  ): Promise<StoredFile> {
    await this.ensureDir();
    const ext = path.extname(originalName).toLowerCase();
    const key = `${randomUUID()}${ext}`;
    const filePath = path.join(this.basePath, key);
    await fs.writeFile(filePath, buffer);
    return { key, path: filePath };
  }

  async get(key: string): Promise<Buffer> {
    const filePath = this.getPath(key);
    return fs.readFile(filePath);
  }

  async delete(key: string): Promise<void> {
    const filePath = this.getPath(key);
    try {
      await fs.unlink(filePath);
    } catch {
      // Datei existiert möglicherweise nicht mehr
    }
  }

  getPath(key: string): string {
    // Schutz vor Path-Traversal
    const sanitized = path.basename(key);
    return path.join(this.basePath, sanitized);
  }
}

let storageInstance: StorageProvider | null = null;

export function getStorage(): StorageProvider {
  if (!storageInstance) {
    storageInstance = new LocalStorageProvider();
  }
  return storageInstance;
}
