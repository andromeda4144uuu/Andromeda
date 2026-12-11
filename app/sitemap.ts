import type { MetadataRoute } from "next";

const BASE = "https://andromeda-design.ru";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/portfolio/branding`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/portfolio/digital`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/portfolio/illustrations`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/portfolio/packaging`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/portfolio/photobooks`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/portfolio/print`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
