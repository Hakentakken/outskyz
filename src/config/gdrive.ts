import documentary from "@/config/documentary.json";

/** Original footage is archived in Drive; playback uses Cloudflare static assets. */
export const DOCUMENTARY_FOLDER_ID = "1xJPv33uQ5P9MCHCra9s-qrQNCNu3KVp4";

/** Preserve links using the original Drive IDs without proxying video bytes. */
export function getDocumentaryUrl(fileId: string): string | undefined {
  return documentary.find((clip) => clip.id === fileId)?.src;
}
