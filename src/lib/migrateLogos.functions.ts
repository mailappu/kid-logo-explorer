import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

type MigrateResult =
  | { name: string; oldUrl: string; newUrl: string; status: "success" }
  | { name: string; error: string; status: "failed" };

export const migrateLogos = createServerFn({ method: "POST" }).handler(async () => {
  const supabase = createClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_SERVICE_ROLE_KEY"]!,
  );

  console.log("Starting logo migration...");

  const { data: logos, error: fetchError } = await supabase
    .from("logo_items")
    .select("*")
    .eq("category", "airline");

  if (fetchError) {
    console.error("Error fetching logos:", fetchError);
    throw new Error(fetchError.message);
  }

  const results: MigrateResult[] = [];

  for (const logo of logos ?? []) {
    try {
      const imageResponse = await fetch(logo.logo_image_url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; LogoMigration/1.0)" },
      });
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.blob();
      const imageBuffer = await imageBlob.arrayBuffer();
      const filename = `${String(logo.name).toLowerCase().replace(/\s+/g, "-")}.${
        imageBlob.type.split("/")[1] || "png"
      }`;

      const { error: uploadError } = await supabase.storage
        .from("airline-logos")
        .upload(filename, imageBuffer, { contentType: imageBlob.type, upsert: true });
      if (uploadError) throw new Error(uploadError.message);

      const {
        data: { publicUrl },
      } = supabase.storage.from("airline-logos").getPublicUrl(filename);

      const { error: updateError } = await supabase
        .from("logo_items")
        .update({ logo_image_url: publicUrl })
        .eq("id", logo.id);
      if (updateError) throw new Error(updateError.message);

      results.push({
        name: logo.name,
        oldUrl: logo.logo_image_url,
        newUrl: publicUrl,
        status: "success",
      });
    } catch (error) {
      console.error(`Error processing ${logo.name}:`, error);
      results.push({
        name: logo.name,
        error: error instanceof Error ? error.message : "Unknown error",
        status: "failed",
      });
    }
  }

  const successCount = results.filter((r) => r.status === "success").length;
  const failedCount = results.filter((r) => r.status === "failed").length;

  return {
    message: "Logo migration completed",
    totalProcessed: results.length,
    successCount,
    failedCount,
    results,
  };
});
