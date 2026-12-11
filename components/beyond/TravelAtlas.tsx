"use client";

import { useMemo, useState } from "react";
import { destinations, photos, routes, videos } from "@/data/creative";
import type { GlobeMarker } from "@/components/three/creative/Objects";
import CreativeSlot, { useControl } from "./CreativeSlot";

export default function TravelAtlas() {
  const control = useControl();
  const [sel, setSel] = useState<string | null>(null);
  const markers = useMemo<GlobeMarker[]>(() => destinations.map((d) => ({ id: d.id, lat: d.lat, lng: d.lng, kind: d.kind, label: d.name })), []);
  const routeCoords = useMemo(
    () =>
      routes
        .map((r) => r.stops.map((id) => destinations.find((d) => d.id === id)).filter(Boolean).map((d) => [d!.lat, d!.lng] as [number, number]))
        .filter((r) => r.length > 1),
    [],
  );
  const d = destinations.find((x) => x.id === sel);
  const visited = destinations.filter((x) => x.kind === "visited");
  const choose = (id: string) => {
    control.current.yaw = 0;
    control.current.pitch = 0;
    setSel(id);
  };

  return (
    <div className="bx-split bx-split-flip">
      <CreativeSlot scene="globe" className="bx-stage bx-globe" draggable control={control} markers={markers} routes={routeCoords} selected={sel} onSelect={choose} />
      <div className="bx-panel" data-reveal>
        <p className="bx-panel-label mono" id="dest-label">
          Places
        </p>
        <ul className="bx-dests" aria-labelledby="dest-label">
          {destinations.map((x) => (
            <li key={x.id}>
              <button type="button" className="bx-dest" aria-pressed={sel === x.id} onClick={() => (sel === x.id ? setSel(null) : choose(x.id))}>
                <span className={`bx-pin${x.kind === "home" ? " is-home" : ""}`} aria-hidden="true" />
                <span>{x.name}</span>
                <span className="mono muted small">{x.kind === "home" ? "Home base" : x.country}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="bx-dest-card" aria-live="polite">
          {d ? (
            <>
              <p className="bx-dest-t">
                {d.name}, {d.country}
              </p>
              <p className="mono muted small">{[d.kind === "home" ? "Home base" : d.company, d.year].filter(Boolean).join(" · ")}</p>
              {d.story && <p>{d.story}</p>}
              <Linked ids={d.photoIds} videoIds={d.videoIds} />
            </>
          ) : (
            <p className="muted">
              {visited.length
                ? "Select a place to read about it."
                : "The places I have travelled to, on my own and with others, will be pinned here with photos, video and short stories. For now, only home is marked."}
            </p>
          )}
        </div>
        <p className="bx-hint mono">Drag the globe to turn it.</p>
      </div>
    </div>
  );
}

function Linked({ ids = [], videoIds = [] }: { ids?: string[]; videoIds?: string[] }) {
  const ps = photos.filter((p) => ids.includes(p.id) && !p.placeholder);
  const vs = videos.filter((v) => videoIds.includes(v.id) && !v.placeholder);
  if (!ps.length && !vs.length) return null;
  return (
    <ul className="bx-linked">
      {ps.map((p) => (
        <li key={p.id}>
          <a href="#photography">{p.title}</a>
        </li>
      ))}
      {vs.map((v) => (
        <li key={v.id}>
          <a href="#film">{v.title}</a>
        </li>
      ))}
    </ul>
  );
}
