import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import Page from "./page-client";

async function getEntry(id: string) {
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return null;
    const sb = createClient(url, key);
    const { data } = await sb
      .from("PhotoLog")
      .select("title, description, group")
      .eq("id", id)
      .limit(1)
      .single();
    return data as {
      title?: string | null;
      description?: string | null;
      group?: string | null;
    } | null;
  } catch {
    return null;
  }
}

const categoryGroups = ["robot", "innovation", "team", "core-values", "competition"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const entry = await getEntry(id);
  const description = (
    entry?.description ||
    "Photo entry from Billistic Beaniez Team #3818 — Perth, Australia."
  )
    .replace(/\s+/g, " ")
    .slice(0, 160);
  // Category photos are linked from their category page at
  // /photo-log/{group}/{id} — canonicalize there so the two URLs for the
  // same photo don't compete. Ungrouped photos keep the root URL.
  const grouped = entry?.group && categoryGroups.includes(entry.group);
  return {
    title: entry?.title ? `${entry.title} | Photo Log` : "Photo Log",
    description,
    alternates: {
      canonical: grouped
        ? `https://www.billisticbeaniez.com/photo-log/${entry!.group}/${id}`
        : `https://www.billisticbeaniez.com/photo-log/${id}`,
    },
  };
}

export default Page;
