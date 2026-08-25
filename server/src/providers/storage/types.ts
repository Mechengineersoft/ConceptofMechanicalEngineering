export interface UploadResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export interface StorageProvider {
  name: string;
  save(file: { buffer: Buffer; originalName: string; mimeType: string }): Promise<UploadResult>;
}
