import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const InputSchema = z.object({
  logos: z.array(
    z.object({
      name: z.string().min(1),
      fileName: z.string().min(1),
      imageData: z.string().min(1), // base64 encoded
    }),
  ),
});

type UploadResult =
  | { name: string; status: "success"; url: string }
  | { name: string; status: "error"; error: string };

export const uploadGeneratedLogos = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const supabase = createClient(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_SERVICE_ROLE_KEY"]!,
    );

    const results: UploadResult[] = [];

    for (const logo of data.logos) {
      try {
        const imageBuffer = Uint8Array.from(atob(logo.imageData), (c) => c.charCodeAt(0));

        const { error: uploadError } = await supabase.storage
          .from("airline-logos")
          .upload(logo.fileName, imageBuffer, { contentType: "image/png", upsert: true });
        if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

        const {
          data: { publicUrl },
        } = supabase.storage.from("airline-logos").getPublicUrl(logo.fileName);

        const { error: dbError } = await supabase.from("logo_items").upsert(
          {
            name: logo.name,
            logo_image_url: publicUrl,
            category: "airline",
            is_active: true,
          },
          { onConflict: "name" },
        );
        if (dbError) throw new Error(`Database upsert failed: ${dbError.message}`);

        results.push({ name: logo.name, status: "success", url: publicUrl });
      } catch (error) {
        console.error(`Error processing ${logo.name}:`, error);
        results.push({
          name: logo.name,
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    const successCount = results.filter((r) => r.status === "success").length;
    const failedCount = results.filter((r) => r.status === "error").length;

    return { totalProcessed: results.length, successCount, failedCount, results };
  });
