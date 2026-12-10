// Server-rendered JSON-LD ( crawlers see it in the initial HTML, no JS needed).
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Billistic Beaniez",
  url: "https://www.billisticbeaniez.com",
  description:
    "Billistic Beaniez (Team 3818) is a FIRST LEGO League robotics team from Perth, Western Australia. 2025 Innovation Award winners at Forrestfield Regional and 2nd Place Innovation Award at Nationals West.",
  logo: "https://www.billisticbeaniez.com/og-image.png",
  sameAs: [],
  foundingDate: "2025",
  location: {
    "@type": "Place",
    name: "Perth, Western Australia",
  },
  keywords: "FIRST LEGO League, FLL, robotics team, STEM, engineering, LEGO robot, innovation project, Perth, Western Australia, team 3818",
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Billistic Beaniez",
  url: "https://www.billisticbeaniez.com",
  description:
    "Billistic Beaniez (Team 3818) is a FIRST LEGO League robotics team from Perth, WA. Explore our robot, Innovation Project, and FLL journey.",
  publisher: {
    "@type": "Organization",
    name: "Billistic Beaniez",
  },
};

/** Serialize safely for an inline <script> tag (escape "<" so "</script>" can't break out). */
function jsonLdScript(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function JsonLd() {
  return (
    <>
      <script
        type="application/ld+json"
        id="organization-jsonld"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        id="website-jsonld"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
      />
    </>
  );
}
