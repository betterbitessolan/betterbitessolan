import { createFileRoute } from "@tanstack/react-router";
import { readPublicCatalog } from "@/lib/catalog.server";

export const Route = createFileRoute("/api/public/catalog")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        try {
          const catalog = await readPublicCatalog();
          return Response.json(catalog, {
            headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
          });
        } catch {
          return Response.json({ message: "Menu unavailable. Please try again." }, { status: 503 });
        }
      },
    },
  },
});
