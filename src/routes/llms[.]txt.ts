import { createFileRoute } from "@tanstack/react-router";
import { readPublicCatalog } from "@/lib/catalog.server";
import { catalogMarkdown } from "@/lib/public-content";

export const Route = createFileRoute("/llms.txt")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        try {
          const catalog = await readPublicCatalog();
          return new Response(catalogMarkdown(catalog.items), {
            headers: {
              "Content-Type": "text/markdown; charset=utf-8",
              "Cache-Control": "public, max-age=300",
            },
          });
        } catch {
          return new Response("Better Bites menu information is temporarily unavailable.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
          });
        }
      },
    },
  },
});
