import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const Logo = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string(),
  updatedAt: z.string(),
});

const PAGE = 500;

export const Route = createFileRoute("/api/public/logos")({
  server: {
    handlers: apiHandlers(
      // Public on purpose: the logo list is non-sensitive and the app has no accounts.
      apiGet({
        name: "listLogos",
        public: true,
        input: z.object({ category: z.string().trim().min(1).max(50).optional() }),
        output: z.object({ logos: z.array(Logo) }),
        handler: async ({ input, supabase }) => {
          const category = input.category ?? "airline";
          const logos: z.infer<typeof Logo>[] = [];
          for (;;) {
            const { data, error } = await supabase
              .from("logo_items")
              .select("id, name, logo_image_url, updated_at")
              .eq("is_active", true)
              .eq("category", category)
              .order("id")
              .range(logos.length, logos.length + PAGE - 1);
            if (error) throw error;
            for (const row of data) {
              logos.push({
                id: row.id,
                name: row.name,
                imageUrl: row.logo_image_url,
                updatedAt: row.updated_at,
              });
            }
            if (data.length < PAGE) break;
          }
          return { logos };
        },
      }),
    ),
  },
});
