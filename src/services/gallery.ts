import type { SupabaseClient } from "@supabase/supabase-js";
import {
  type GalleryImage,
  type DbGalleryImage,
  mapDbGalleryImage,
} from "@/data/gallery";

/**
 * Live gallery images: active rows from the DB, mapped to the static
 * `GalleryImage` shape (media type inferred from the src extension).
 * Empty results stay empty; database failures are reported to the caller.
 */
export async function fetchGalleryImages(
  client: SupabaseClient,
): Promise<GalleryImage[]> {
  try {
    const { data, error } = await client
      .from("gallery_images")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (!data) return [];
    return (data as DbGalleryImage[]).map(mapDbGalleryImage);
  } catch {
    throw new Error("The gallery is temporarily unavailable.");
  }
}
