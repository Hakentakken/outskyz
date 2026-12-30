import type { SupabaseClient } from "@supabase/supabase-js";
import {
  type Adventure,
  type DbAdventure,
  mergeDbAdventure,
} from "@/data/adventures";

/** Active database rows, with static editorial details. Errors propagate. */
export async function fetchAdventures(
  client: SupabaseClient,
): Promise<Adventure[]> {
  try {
    const { data, error } = await client
      .from("adventures")
      .select("*")
      .eq("is_active", true)
      .order("number", { ascending: true });

    if (error) throw error;
    if (!data) return [];
    return (data as DbAdventure[]).map((row) => mergeDbAdventure(row));
  } catch {
    throw new Error("The adventure catalogue is temporarily unavailable.");
  }
}

/**
 * Live single adventure by slug. Prefers the DB row so admin edits to the
 * description, rate, image, etc. take effect immediately. Missing rows return null.
 */
export async function fetchAdventureBySlug(
  client: SupabaseClient,
  slug: string,
): Promise<Adventure | null> {
  try {
    const { data, error } = await client
      .from("adventures")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .single();
    if (error || !data) return null;
    return mergeDbAdventure(data as DbAdventure);
  } catch {
    return null;
  }
}
