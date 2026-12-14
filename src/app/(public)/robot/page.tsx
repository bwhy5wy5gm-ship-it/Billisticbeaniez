import type { Metadata } from "next";
import RobotPageClient from "./page-client";
import { jsonLdScript } from "@/components/json-ld";

export const metadata: Metadata = {
  alternates: { canonical: "https://www.billisticbeaniez.com/robot" },
  title: "Our Robot | FIRST LEGO League",
  description:
    "Billistic Bot is our FIRST LEGO League competition robot, built on LEGO SPIKE Prime by Billistic Beaniez (Team 3818, Perth). 2026-27 BioGlow season — Core Values Award at Forrestfield Regional, Engineering Excellence Award at National Championship West.",
};

const robotJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Our Robot — Billistic Bot",
  url: "https://www.billisticbeaniez.com/robot",
  description:
    "Billistic Bot is the FIRST LEGO League competition robot of Billistic Beaniez (Team 3818) of Perth, Australia — a LEGO SPIKE Prime robot built for the 2026-27 BioGlow season.",
  about: {
    "@type": "Thing",
    name: "Billistic Bot",
    description:
      "Billistic Bot is a compact LEGO SPIKE Prime robot designed and built by the Billistic Beaniez FIRST LEGO League team (Team 3818) to complete competition missions autonomously with sensors and pre-programmed routines.",
  },
};

export default function RobotPage() {
  return (
    <>
      <script
        type="application/ld+json"
        id="robot-jsonld"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(robotJsonLd) }}
      />
      <RobotPageClient />
    </>
  );
}
