import type { Metadata } from "next";
import { profile } from "@/data/profile";

/** Page metadata with a canonical URL and matching Open Graph / Twitter fields. */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} · ${profile.name}`, description, url: path, siteName: profile.name, type: "website", locale: "en_GB" },
    twitter: { card: "summary_large_image", title: `${title} · ${profile.name}`, description },
  };
}

export function breadcrumbs(items: { name: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.path !== undefined ? { item: `${profile.site}${it.path}` } : {}),
    })),
  };
}
