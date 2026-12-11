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
      .from("ProjectUpdate")
      .select("title, description")
      .eq("id", id)
      .limit(1)
      .single();
    return data as { title?: string | null; description?: string | null } | null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const entry = await getEntry(id);
  const description = (
    entry?.description ||
    "Project update from Billistic Beaniez Team #3818 — Perth, Australia."
  )
    .replace(/\s+/g, " ")
    .slice(0, 160);
  return {
    title: entry?.title ? `${entry.title} | Project Updates` : "Project Updates",
    description,
    alternates: {
      canonical: `https://www.billisticbeaniez.com/updates/${id}`,
    },
  };
}

export default Page;
