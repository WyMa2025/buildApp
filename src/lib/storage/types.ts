export interface StoredFile {
  key: string;
  path: string;
}

export interface StorageProvider {
  save(
    buffer: Buffer,
    originalName: string,
    mimeType: string
  ): Promise<StoredFile>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  getPath(key: string): string;
}
