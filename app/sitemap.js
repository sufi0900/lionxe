// app/sitemap.js — Dynamic + Static XML Sitemap for https://lionxe.com
import { client } from "@/sanity/lib/client";
import { STATIC_AUDITS } from "@/app/lib/audits-static-data";

export const revalidate = 3600; // Revalidate every hour for new Sanity audits

const BASE_URL = "https://lionxe.com";

async function getPublishedAuditSlugs() {
  const query = `*[_type == "lionxeReview" && defined(slug.current)] | order(publishedAt desc) {
    "slug": slug.current,
    _updatedAt,
    publishedAt
  }`;

  try {
    const reviews = await client.fetch(query);
    return Array.isArray(reviews) ? reviews : [];
  } catch (error) {
    console.error("[sitemap] Failed to fetch Sanity lionxeReview entries:", error?.message || error);
    return [];
  }
}

export default async function sitemap() {
  const now = new Date();

  const staticRoutes = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    // Core Framework & Scoring Standard
    {
      url: `${BASE_URL}/framework`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/rubric`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/audits`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    // The 4 LIONXE Pillars
    {
      url: `${BASE_URL}/long-term-logic`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/internal-optimization`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/non-negotiable-integrity`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/exceptional-distinction`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    // Standards, Scorecard & Case Studies
    {
      url: `${BASE_URL}/review-standards`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/scorecard-system`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/case-studies/pakistan-digital-agency-home-services-audit`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    // Organization & Info
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/founder`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // Legal
    {
      url: `${BASE_URL}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Static audit registry entries (e.g. /audits/brooklyn-area-rug-cleaning-independent-assessment)
  const staticAuditEntries = (STATIC_AUDITS || [])
    .filter((audit) => Boolean(audit?.slug))
    .map((audit) => ({
      url: `${BASE_URL}/audits/${audit.slug}`,
      lastModified: audit.auditDate ? new Date(audit.auditDate) : now,
      changeFrequency: "monthly",
      priority: 0.85,
    }));

  // Dynamic Sanity audit reviews (auto-discovered as new lionxeReview docs are published)
  const sanityReviews = await getPublishedAuditSlugs();
  const sanityAuditEntries = sanityReviews
    .filter((review) => Boolean(review?.slug))
    .map((review) => ({
      url: `${BASE_URL}/audits/${review.slug}`,
      lastModified: new Date(review._updatedAt || review.publishedAt || now),
      changeFrequency: "monthly",
      priority: 0.85,
    }));

  // Combine, deduplicate by URL (Sanity entries override static duplicates if migrated), and sort by priority
  const seen = new Set();
  const combined = [...staticRoutes, ...sanityAuditEntries, ...staticAuditEntries].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });

  return combined.sort((a, b) => b.priority - a.priority);
}
