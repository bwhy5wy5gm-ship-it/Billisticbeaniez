import type { Metadata } from "next";
import UpdatesPageClient from "./page-client";
import { prisma } from "@/lib/prisma";
import { jsonLdScript } from "@/components/json-ld";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "https://www.billisticbeaniez.com/updates" },
  title: "Project Updates | FIRST LEGO League",
  description:
    "Follow Billistic Beaniez (Team 3818) through the 2026-27 BioGlow FIRST LEGO League season — robot build updates for Billistic Bot, Innovation Project progress, and competition results from Forrestfield Regional and National Championship West.",
};

type UpdateRow = {
  id: string;
  title: string;
  description: string;
  date: string;
  photos: string;
  createdAt: string;
};

// Server-fetch updates so crawlers see the real content in the initial HTML
// (the client-side fetch alone renders loading skeletons to Google).
async function getUpdates(): Promise<
  { id: string; title: string; description: string; date: string; photos: string[]; createdAt: string }[]
> {
  try {
    const rows = (await prisma.projectUpdate.findMany()) as unknown as UpdateRow[];
    return rows.map((u) => {
      let photos: string[] = [];
      try {
        photos = JSON.parse(u.photos || "[]");
      } catch {
        photos = [];
      }
      return { ...u, photos };
    });
  } catch {
    return [];
  }
}

export default async function UpdatesPage() {
  const updates = await getUpdates();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Billistic Beaniez Project Updates",
    numberOfItems: updates.length,
    itemListElement: updates.slice(0, 20).map((u, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: u.title,
      url: `https://www.billisticbeaniez.com/updates/${u.id}`,
      description: u.description.replace(/\s+/g, " ").slice(0, 160),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        id="updates-itemlist-jsonld"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(itemListJsonLd) }}
      />
      <UpdatesPageClient initialUpdates={updates} />
    </>
  );
}
