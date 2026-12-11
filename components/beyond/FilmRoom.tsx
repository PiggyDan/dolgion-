"use client";

// Showreel and video gallery. Self-hosted files use the native player with preload="none";
// YouTube videos stay a still frame until the visitor presses play (nothing loads from YouTube before).

import { useState } from "react";
import { Play } from "lucide-react";
import { videos, type Video } from "@/data/creative";
import Placeholder from "./Placeholder";

export function VideoPlayer({ v }: { v: Video }) {
  const [embed, setEmbed] = useState(false);
  if (v.placeholder || (!v.src && !v.youtube)) return <Placeholder label={v.title} kind="Video" ratio="16 / 9" />;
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
  const main = videos.filter((v) => v.kind !== "behind-the-scenes");
  const bts = videos.filter((v) => v.kind === "behind-the-scenes");
  const [id, setId] = useState(main[0]?.id);
  const cur = main.find((v) => v.id === id) ?? main[0];
  if (!cur) return null;

  return (
    <div className="bx-film">
      <div className="bx-screen" data-reveal>
        <VideoPlayer key={cur.id} v={cur} />
        <div className="bx-screen-cap">
          <p className="bx-screen-t">{cur.title}</p>
          <p className="muted">{[cur.role, cur.year, cur.duration].filter(Boolean).join(" · ") || cur.description}</p>
        </div>
      </div>
      {main.length > 1 && (
        <div className="bx-reel-list" role="group" aria-label="Choose a video">
          {main.map((v) => (
            <button key={v.id} type="button" className="bx-reel-item" aria-pressed={v.id === cur.id} onClick={() => setId(v.id)} data-reveal>
              <span className="bx-thumb">
                {v.poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.poster} alt="" loading="lazy" />
                ) : (
                  <span className="bx-thumb-ph mono">{v.placeholder ? "Placeholder" : "Video"}</span>
                )}
              </span>
              <span className="bx-reel-t">{v.title}</span>
              <span className="mono muted small">{v.kind === "showreel" ? "Showreel" : "Film"}</span>
            </button>
          ))}
        </div>
      )}
      {bts.length > 0 && (
        <div className="bx-bts">
          <div data-reveal>
            <h3>Behind the scenes</h3>
            <p className="muted">{bts[0].description}</p>
          </div>
          <div className="bx-bts-media" data-reveal>
            <VideoPlayer v={bts[0]} />
          </div>
        </div>
      )}
    </div>
  );
}
