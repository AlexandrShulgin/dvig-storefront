interface UploadingAlbumInfo {
  expectedCount: number;
  startTime: number;
}

const uploadingAlbums = new Map<string | number, UploadingAlbumInfo>();

export const trackUploadingAlbum = (key: string | number, expectedCount: number) => {
  if (!key) return;
  uploadingAlbums.set(key, { expectedCount, startTime: Date.now() });
};

export const finishUploadingAlbum = (key: string | number) => {
  if (!key) return;
  uploadingAlbums.delete(key);
};

export const getUploadingAlbumCount = (key?: string | number | null): number | undefined => {
  if (!key) return undefined;
  const info = uploadingAlbums.get(key);
  if (!info) return undefined;
  if (Date.now() - info.startTime > 120000) {
    uploadingAlbums.delete(key);
    return undefined;
  }
  return info.expectedCount;
};

export const isAlbumUploading = (key?: string | number | null): boolean => {
  return getUploadingAlbumCount(key) !== undefined;
};

