import { createClient } from "@/lib/supabase/server";
import type { Tag } from "@/lib/types/product";

export async function getAllTags(): Promise<Tag[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("tags").select("*").order("name");

  if (error) {
    console.error("getAllTags error", error);
    return [];
  }
  return data ?? [];
}
