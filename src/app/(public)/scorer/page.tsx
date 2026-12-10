import type { Metadata } from "next";
import ScorerPageClient from "./page-client";

export const metadata: Metadata = {
  alternates: { canonical: "https://www.billisticbeaniez.com/scorer" },
  title: "Practice Game Scorer | Billistic Beaniez FIRST LEGO League",
  description:
    "Free FLL BioGlow Founders practice game scorer with a mission checklist, precision scoring, and a 2 minute 30 second match timer with sound effects. Works on mobile.",
};

export default function ScorerPage() {
  return <ScorerPageClient />;
}
