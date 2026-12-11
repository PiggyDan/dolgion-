import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { ogCard, ogSize } from "@/lib/og";

export const alt = `Case study by ${profile.name}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return ogCard({ kicker: p ? `Case study · ${p.name}` : "Case study", title: p?.headline ?? profile.name });
}
