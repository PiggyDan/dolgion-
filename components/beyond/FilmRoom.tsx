"use client";

// Showreel and video gallery. Self-hosted files use the native player with preload="none";
// YouTube videos stay a still frame until the visitor presses play (nothing loads from YouTube before).

import { useState } from "react";
import { Play } from "lucide-react";
import { videos, type Video } from "@/data/creative";
import CreativeSlot from "./CreativeSlot";

const KIND: Record<Video["kind"], string> = { showreel: "Showreel", film: "Film", "behind-the-scenes": "Behind the scenes" };

export function VideoPlayer({ v }: { v: Video }) {
  const [embed, setEmbed] = useState(false);
  if (v.src)
    return (
      <video className="bx-video" controls preload="none" playsInline poster={v.poster} aria-label={v.title}>
        <source src={v.src} type="video/mp4" />
      </video>
    );
  if (embed)
    return (
      <iframe
        className="bx-video"
        src={`https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1&rel=0`}
        title={v.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  return (
    <button type="button" className="bx-video bx-facade" onClick={() => setEmbed(true)} style={v.poster ? { backgroundImage: `url(${v.poster})` } : undefined}>
      <span className="bx-play">
        <Play size={22} aria-hidden="true" />
      </span>
      <span className="sr-only">Play {v.title} (loads YouTube)</span>
    </button>
  );
}

export default function FilmRoom() {
  // Videos that are not ready yet are listed by name only; the player appears once there is one to play.
  const ready = videos.filter((v) => !v.placeholder && (v.src || v.youtube));
  const pending = videos.filter((v) => !ready.includes(v));
  const [id, setId] = useState(ready[0]?.id);
  const cur = ready.find((v) => v.id === id) ?? ready[0];

  return (
    <div className="bx-film">
      {cur && (
        <div className="bx-screen" data-reveal>
          <VideoPlayer key={cur.id} v={cur} />
          <div className="bx-screen-cap">
            <p className="bx-screen-t">{cur.title}</p>
            <p className="muted">{[cur.role, cur.year, cur.duration].filter(Boolean).join(" · ") || cur.description}</p>
          </div>
        </div>
      )}
      {ready.length > 1 && (
        <div className="bx-reel-list" role="group" aria-label="Choose a video">
          {ready.map((v) => (
            <button key={v.id} type="button" className="bx-reel-item" aria-pressed={v.id === cur.id} onClick={() => setId(v.id)} data-reveal>
              <span className="bx-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {v.poster ? <img src={v.poster} alt="" loading="lazy" /> : <Play size={20} aria-hidden="true" />}
              </span>
              <span className="bx-reel-t">{v.title}</span>
              <span className="muted small">{KIND[v.kind]}</span>
            </button>
          ))}
        </div>
      )}
      <div className="bx-unit is-side is-flip" data-reveal>
        <CreativeSlot scene="cinema" className="bx-stage" />
        {pending.length > 0 && (
          <div className="bx-panel">
            <p className="bx-panel-label" id="film-label">
              Coming soon
            </p>
            <ul className="bx-soon" aria-labelledby="film-label">
              {pending.map((v) => (
                <li key={v.id}>
                  <span>{v.title}</span>
                  {v.description && <span className="muted small">{v.description}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
