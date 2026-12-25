import type React from "react";

// An honest empty frame: it says it is a placeholder, and what will go in it.
// Used wherever real media has not been supplied yet.

export default function Placeholder({
  label,
  kind = "Photo",
  ratio,
  className = "",
}: {
  label: string;
  kind?: "Photo" | "Video" | "Recording";
  ratio?: string;
  className?: string;
}) {
  return (
    <div className={`ph ${className}`} style={ratio ? { aspectRatio: ratio } : undefined} role="img" aria-label={`Placeholder: ${label}. ${kind} not added yet.`}>
      <span className="ph-tag mono">Placeholder</span>
      <span className="ph-label">{label}</span>
      <span className="ph-hint mono">{kind} coming soon</span>
    </div>
  );
}

/** Marks stand-in photos and footage without naming the author (all are CC0 / public domain, no credit required).
 *  Authors and sources stay on record in data/creative.ts. */
export function SampleTag() {
  return (
    <span className="sample-credit">
      <span className="ph-tag">Sample</span>
    </span>
  );
}

/** Full credit line, used for the sample recordings. */
export function SampleCredit({ sample, className = "" }: { sample: { by: string; license: string; source: string }; className?: string }) {
  return (
    <span className={`sample-credit ${className}`}>
      <span className="ph-tag">Sample</span>{" "}
      <a href={sample.source} target="_blank" rel="noopener noreferrer">
        {sample.by}, {sample.license}
        <span className="sr-only"> (source, opens in a new tab)</span>
      </a>
    </span>
  );
}

/** Section note shown when any media in it is a sample. */
export function SampleNote({ children }: { children: React.ReactNode }) {
  return <p className="sample-note">{children}</p>;
}
