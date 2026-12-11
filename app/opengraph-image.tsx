import { profile } from "@/data/profile";
import { ogCard, ogSize } from "@/lib/og";

export const alt = `${profile.name}: ${profile.title}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return ogCard({ kicker: "Infrastructure · Systems · Software", title: profile.statement });
}
