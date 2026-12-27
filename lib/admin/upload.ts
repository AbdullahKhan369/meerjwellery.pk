import { createClient } from "@/lib/supabase/client";
/** Browser only. Returns the public URL. Bucket limit: 5 MB, jpg/png/webp/avif. */
export async function uploadImage(file: File, folder: "products" | "categories" | "banners") {
  const supabase = createClient();
  const path = `${folder}/${crypto.randomUUID()}.${file.name.split(".").pop()!.toLowerCase()}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}
