// Server-rendered JSON-LD (crawlers see it in the initial HTML, no JS needed).
// Award facts are read from the same SiteContent rows the homepage shows, so the
// structured data always matches what is uploaded in Admin > Pages > Home.
import { createClient } from "@supabase/supabase-js";

const FALLBACK_AWARDS = {
  title: "2026 Award Winners",
  desc: "Recognised for Core Values and excellence in FIRST LEGO League.",
  award1: { title: "Core Values Award", desc: "Forrestfield Regional Competition" },
  award2: { title: "Engineering Excellence Award", desc: "National Championship West" },
};

async function getAwardFacts() {
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return FALLBACK_AWARDS;
    const sb = createClient(url, key);
    const { data } = await sb
      .from("SiteContent")
      .select("key, value")
      .in("key", [
        "home.awards2026.title",
        "home.awards2026.desc",
        "home.awards2026.award1.title",
        "home.awards2026.award1.desc",
        "home.awards2026.award2.title",
        "home.awards2026.award2.desc",
      ]);
    const map = Object.fromEntries((data || []).map((r) => [r.key, r.value]));
    return {
      title: map["home.awards2026.title"] || FALLBACK_AWARDS.title,
      desc: map["home.awards2026.desc"] || FALLBACK_AWARDS.desc,
      award1: {
        title: (map["home.awards2026.award1.title"] || FALLBACK_AWARDS.award1.title).trim(),
        desc: (map["home.awards2026.award1.desc"] || FALLBACK_AWARDS.award1.desc).trim(),
      },
      award2: {
        title: (map["home.awards2026.award2.title"] || FALLBACK_AWARDS.award2.title).trim(),
        desc: (map["home.awards2026.award2.desc"] || FALLBACK_AWARDS.award2.desc).trim(),
      },
    };
  } catch {
    return FALLBACK_AWARDS;
  }
}

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Billistic Beaniez",
  url: "https://www.billisticbeaniez.com",
  description:
    "Billistic Beaniez (Team 3818) is a FIRST LEGO League robotics team from Perth, Western Australia. 2025 Innovation Award winners at Forrestfield Regional and 2nd Place Innovation Award at Nationals West. In the 2026-27 BioGlow season they won the Core Values Award at the Forrestfield Regional Competition and the Engineering Excellence Award at the National Championship West. Their competition robot is named Billistic Bot.",
  logo: "https://www.billisticbeaniez.com/og-image.png",
  sameAs: [],
  foundingDate: "2025",
  location: {
    "@type": "Place",
    name: "Perth, Western Australia",
  },
  keywords:
    "FIRST LEGO League, FLL, robotics team, STEM, engineering, LEGO robot, Billistic Bot, BioGlow, Core Values Award, Engineering Excellence Award, Forrestfield Regional, National Championship West, innovation project, Perth, Western Australia, team 3818",
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Billistic Beaniez",
  url: "https://www.billisticbeaniez.com",
  description:
    "Billistic Beaniez (Team 3818) is a FIRST LEGO League robotics team from Perth, WA. Explore our robot Billistic Bot, Innovation Project, and FLL journey.",
  publisher: {
    "@type": "Organization",
    name: "Billistic Beaniez",
  },
};

/** Serialize safely for an inline <script> tag (escape "<" so "</script>" can't break out). */
function jsonLdScript(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export { jsonLdScript };

export async function JsonLd() {
  const awards = await getAwardFacts();

  const organization = {
    ...organizationJsonLd,
    description: organizationJsonLd.description
      .replace("Core Values Award", awards.award1.title)
      .replace("Engineering Excellence Award", awards.award2.title),
    award: [
      `${awards.award1.title} — ${awards.award1.desc} (2026-27 BioGlow season)`,
      `${awards.award2.title} — ${awards.award2.desc} (2026-27 BioGlow season)`,
      "Innovation Award — Forrestfield Regional, 2025",
      "2nd Place Innovation Award — National Championship West, 2025",
    ],
  };

  // The two 2026-27 season competitions and what the team won there.
  const seasonEvents = [
    {
      "@context": "https://schema.org",
      "@type": "SportsEvent",
      name: `FIRST LEGO League BioGlow 2026-27 — ${awards.award1.desc}`,
      sport: "FIRST LEGO League",
      competitor: {
        "@type": "SportsTeam",
        name: "Billistic Beaniez",
        url: "https://www.billisticbeaniez.com",
      },
      location: { "@type": "Place", name: `${awards.award1.desc}, Western Australia` },
      award: awards.award1.title,
      description: `Billistic Beaniez (Team 3818) won the ${awards.award1.title} at the ${awards.award1.desc} during the 2026-27 BioGlow FIRST LEGO League season.`,
    },
    {
      "@context": "https://schema.org",
      "@type": "SportsEvent",
      name: `FIRST LEGO League BioGlow 2026-27 — ${awards.award2.desc}`,
      sport: "FIRST LEGO League",
      competitor: {
        "@type": "SportsTeam",
        name: "Billistic Beaniez",
        url: "https://www.billisticbeaniez.com",
      },
      location: { "@type": "Place", name: `${awards.award2.desc}, Western Australia` },
      award: awards.award2.title,
      description: `Billistic Beaniez (Team 3818) won the ${awards.award2.title} at the ${awards.award2.desc} during the 2026-27 BioGlow FIRST LEGO League season.`,
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        id="organization-jsonld"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organization) }}
      />
      <script
        type="application/ld+json"
        id="website-jsonld"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
      />
      {seasonEvents.map((event, i) => (
        <script
          key={`season-event-${i}`}
          type="application/ld+json"
          id={`season-event-jsonld-${i}`}
          dangerouslySetInnerHTML={{ __html: jsonLdScript(event) }}
        />
      ))}
    </>
  );
}
