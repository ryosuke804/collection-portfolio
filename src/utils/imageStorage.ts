/**
 * Image storage utility.
 * We store remote URLs directly and let expo-image handle caching.
 * No local file download needed.
 */

/** "Download" an image — just returns the remote URL for expo-image to cache. */
export async function downloadAndSaveImage(
  remoteUrl: string,
  _cardId: string
): Promise<string> {
  return remoteUrl;
}

/** Delete a locally saved card image (no-op since we use remote URLs). */
export async function deleteCardImage(_cardId: string): Promise<void> {
  // No-op — expo-image manages its own cache
}
