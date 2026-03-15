import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://firepath.app";

  return [
    { url: baseUrl, lastModified: new Date(), priority: 1 },
    {
      url: `${baseUrl}/fire-calculator`,
      lastModified: new Date(),
      priority: 0.9,
    },
    {
      url: `${baseUrl}/coast-fire`,
      lastModified: new Date(),
      priority: 0.9,
    },
    {
      url: `${baseUrl}/monte-carlo`,
      lastModified: new Date(),
      priority: 0.9,
    },
    {
      url: `${baseUrl}/fire-variants`,
      lastModified: new Date(),
      priority: 0.8,
    },
    {
      url: `${baseUrl}/backtesting`,
      lastModified: new Date(),
      priority: 0.8,
    },
    {
      url: `${baseUrl}/scenarios`,
      lastModified: new Date(),
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: new Date(),
      priority: 0.7,
    },
  ];
}
