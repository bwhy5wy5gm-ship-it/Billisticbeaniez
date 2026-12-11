import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://www.billisticbeaniez.com";
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    // Next normalizes the homepage canonical to origin form (no trailing
    // slash) — keep the sitemap byte-identical to the canonical.
    { url: `${base}`, lastModified: now },
    { url: `${base}/robot`, lastModified: now },
    { url: `${base}/innovation-project`, lastModified: now },
    { url: `${base}/core-values`, lastModified: now },
    { url: `${base}/team-history`, lastModified: now },
    { url: `${base}/team`, lastModified: now },
    { url: `${base}/updates`, lastModified: now },
    { url: `${base}/feedback`, lastModified: now },
    { url: `${base}/photo-log`, lastModified: now },
    { url: `${base}/contact`, lastModified: now },
    { url: `${base}/photo-log/robot`, lastModified: now },
    { url: `${base}/photo-log/innovation`, lastModified: now },
    { url: `${base}/photo-log/team`, lastModified: now },
    { url: `${base}/photo-log/core-values`, lastModified: now },
    { url: `${base}/photo-log/competition`, lastModified: now },
    { url: `${base}/planner`, lastModified: now },
    { url: `${base}/planner/downloads`, lastModified: now },
    { url: `${base}/scorer`, lastModified: now },
    { url: `${base}/docs`, lastModified: now },
    { url: `${base}/dashboard`, lastModified: now },
    { url: `${base}/experiment-design`, lastModified: now },
  ];

  const dynamicPages: MetadataRoute.Sitemap = [];

  // Photo detail URLs are linked from their category pages
  // (/photo-log/{group}/{id}); only ungrouped photos live at the root URL.
  const categoryGroups = new Set(["robot", "innovation", "team", "core-values", "competition"]);

  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (url && key) {
      const sb = createClient(url, key);

      const { data: photos } = await sb
        .from("PhotoLog")
        .select("id, group, createdAt")
        .order("createdAt", { ascending: false });

      if (photos) {
        for (const photo of photos) {
          const path =
            photo.group && categoryGroups.has(photo.group)
              ? `/photo-log/${photo.group}/${photo.id}`
              : `/photo-log/${photo.id}`;
          dynamicPages.push({
            url: `${base}${path}`,
            lastModified: new Date(photo.createdAt),
          });
        }
      }

      // Project updates live in the ProjectUpdate table (see lib/prisma.ts).
      const { data: updates } = await sb
        .from("ProjectUpdate")
        .select("id, createdAt")
        .order("createdAt", { ascending: false });

      if (updates) {
        for (const update of updates) {
          dynamicPages.push({
            url: `${base}/updates/${update.id}`,
            lastModified: new Date(update.createdAt),
          });
        }
      }
    }
  } catch {
    // Database unavailable, return static pages only
  }

  return [...staticPages, ...dynamicPages];
}
