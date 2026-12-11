"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { instruments, musicPhotos, recordings, type InstrumentKey, type Recording } from "@/data/creative";
import CreativeSlot from "./CreativeSlot";
import Placeholder, { SampleCredit, SampleNote } from "./Placeholder";

export default function MusicRoom() {
  const [sel, setSel] = useState<InstrumentKey | null>(null);
  const current = instruments.find((i) => i.key === sel);
  const photo = musicPhotos[0];

  return (
    <div className="bx-music">
      <div className="bx-split">
        <div className="bx-panel" data-reveal>
          <p className="bx-panel-label mono" id="inst-label">
            Instruments
          </p>
          <div className="bx-choices" role="group" aria-labelledby="inst-label">
            <button type="button" className="bx-choice" aria-pressed={sel === null} onClick={() => setSel(null)}>
              The room
            </button>
            {instruments.map((i) => (
              <button key={i.key} type="button" className="bx-choice" aria-pressed={sel === i.key} onClick={() => setSel(i.key)}>
                {i.name}
              </button>
            ))}
          </div>
          <p className="bx-caption" aria-live="polite">
            {current ? (
              <>
                <strong>{current.name}.</strong> {current.note}
              </>
            ) : (
              "Choose an instrument to walk over to it, or select one in the room."
            )}
          </p>
        </div>
        <CreativeSlot scene="studio" className="bx-stage" selected={sel} onSelect={(id) => setSel(id as InstrumentKey)} />
      </div>

      <div className="bx-music-row">
        {photo && (
          <figure className="bx-music-photo" data-reveal>
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 1000px) 55vw, 100vw" />
            <figcaption className="mono">With my guitar.</figcaption>
          </figure>
        )}
        <div className="bx-recordings" data-reveal>
          <h3>Recordings</h3>
          {recordings.length ? (
            <>
              {recordings.some((r) => r.sample) && <SampleNote>Sample recordings (public domain / CC0) until mine are up. Not my playing.</SampleNote>}
              <Player tracks={recordings} />
            </>
          ) : (
            <>
              <p className="muted">My own recordings will live here. Nothing plays on its own; you choose when to listen.</p>
              <Placeholder label="Original recording" kind="Recording" ratio="5 / 2" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

/** Never autoplays: audio starts only from a press on a play button. */
function Player({ tracks }: { tracks: Recording[] }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const track = tracks[idx];

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const t = () => setTime(a.currentTime);
    const d = () => setDur(a.duration);
    const p = () => setPlaying(!a.paused);
    a.addEventListener("timeupdate", t);
    a.addEventListener("loadedmetadata", d);
    a.addEventListener("play", p);
    a.addEventListener("pause", p);
    a.addEventListener("ended", p);
    return () => {
      a.removeEventListener("timeupdate", t);
      a.removeEventListener("loadedmetadata", d);
      a.removeEventListener("play", p);
      a.removeEventListener("pause", p);
      a.removeEventListener("ended", p);
    };
  }, []);

  const toggle = (i: number) => {
    const a = audio.current;
    if (!a) return;
    // the element's source is set only here, never from render, so a re-render can't restart a load
    if (i !== idx || !a.getAttribute("src")) {
      setIdx(i);
      setTime(0);
      setDur(0);
      a.src = tracks[i].src;
      void a.play().catch(() => {});
      return;
    }
    if (a.paused) void a.play().catch(() => {});
    else a.pause();
  };

  return (
    <div className="bx-player">
      <audio ref={audio} preload="none" />
      <ol className="bx-tracks">
        {tracks.map((t, i) => {
          const on = i === idx && playing;
          return (
            <li key={t.src}>
              <button type="button" className="bx-track" onClick={() => toggle(i)} aria-pressed={on}>
                {on ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                <span className="bx-track-t">{t.title}</span>
                <span className="mono muted">
                  {instruments.find((x) => x.key === t.instrument)?.name}
                  {t.year ? ` · ${t.year}` : ""}
                  {t.duration ? ` · ${t.duration}` : ""}
                </span>
                <span className="sr-only">{on ? "Pause" : "Play"}</span>
              </button>
              {t.sample && <SampleCredit sample={t.sample} className="bx-track-credit" />}
            </li>
          );
        })}
      </ol>
      <div className="bx-seek">
        <span className="mono">{fmt(time)}</span>
        <input
          type="range"
          min={0}
          max={dur || 0}
          step={0.1}
          value={time}
          aria-label={`Position in ${track.title}`}
          onChange={(e) => {
            if (audio.current) audio.current.currentTime = Number(e.target.value);
          }}
        />
        <span className="mono">{fmt(dur)}</span>
      </div>
    </div>
  );
}
