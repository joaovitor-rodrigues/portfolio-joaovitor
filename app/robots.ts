import type { MetadataRoute } from "next";
import { absoluta } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    // /api/image fica liberada para o Google e as redes sociais enxergarem as fotos
    rules: { userAgent: "*", allow: ["/", "/api/image"], disallow: ["/admin", "/api/"] },
    sitemap: absoluta("/sitemap.xml"),
  };
}
