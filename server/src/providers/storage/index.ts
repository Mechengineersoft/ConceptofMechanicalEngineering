import { localStorageProvider } from "./localProvider.js";
import type { StorageProvider } from "./types.js";

function resolveProvider(): StorageProvider {
  const providerName = (process.env.STORAGE_PROVIDER || "demo").toLowerCase();
  switch (providerName) {
    case "s3":
    case "supabase":
    case "cloudinary": {
      // TODO: real provider. Read process.env.STORAGE_URL / STORAGE_KEY here
      // and implement `save()` against that provider's upload API, returning
      // the same UploadResult shape ({ url, filename, size, mimeType }).
      console.warn(`[storage] STORAGE_PROVIDER=${providerName} but no implementation wired up yet — falling back to local disk.`);
      return localStorageProvider;
    }
    case "demo":
    default:
      return localStorageProvider;
  }
}

export const storageProvider: StorageProvider = resolveProvider();
