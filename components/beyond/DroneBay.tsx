"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, RotateCw, Undo2, Video } from "lucide-react";
import { droneWork } from "@/data/creative";
import CreativeSlot, { useControl } from "./CreativeSlot";
import Placeholder, { SampleNote, SampleTag } from "./Placeholder";

export default function DroneBay() {
  const control = useControl();
  const [flying, setFlying] = useState(false);
  const [onboard, setOnboard] = useState(false);
  const [has3d, setHas3d] = useState(false);
  const hud = useRef<HTMLDivElement>(null);

  // readings go straight to the DOM: no React render per frame
  useEffect(() => {
    const c = control.current;
    if (!onboard) return;
    const put = (k: string, v: string) => {
      const el = hud.current?.querySelector(`[data-hud=${k}]`);
      if (el) el.textContent = v;
    };
    c.onTelemetry = (t) => {
      put("alt", `${Math.max(0, t.alt).toFixed(0)} m`);
      put("speed", `${t.speed.toFixed(1)} m/s`);
      put("heading", `${String(t.heading).padStart(3, "0")}°`);
      put("tilt", `${t.tilt}°`);
    };
    c.invalidate?.();
    return () => {
      c.onTelemetry = undefined;
    };
  }, [onboard, control]);

  const turn = (d: number) => {
    // from inside the drone, turning left is the opposite rotation to spinning the model left
    control.current.yaw += onboard ? -d : d;
    control.current.invalidate?.();
  };
  const reset = () => {
    control.current.yaw = 0;
    control.current.pitch = 0;
    control.current.invalidate?.();
  };
  const tilt = (d: number) => {
    control.current.pitch = Math.max(-0.55, Math.min(0.55, control.current.pitch + d));
    control.current.invalidate?.();
  };
  const toggleView = () => {
    const next = !onboard;
    setOnboard(next);
    if (next) {
      setFlying(true);
      control.current.spin = 1;
    }
    reset();
  };
  const toggle = () => {
    const next = !flying;
    setFlying(next);
    control.current.spin = next ? 1 : 0;
    control.current.invalidate?.();
  };

  return (
    <div className="bx-drone">
      <div className="bx-unit" data-reveal>
        <div className="bx-view">
          <CreativeSlot scene="drone" className="bx-stage" draggable control={control} onboard={onboard} onTier={(t) => setHas3d(t !== "none")} />
          {onboard && (
            <div className="bx-hud mono" ref={hud} aria-hidden="true">
              <div className="bx-hud-row is-top">
                <span>Drone camera</span>
                <span>Heading <span data-hud="heading">000°</span></span>
              </div>
              <span className="bx-hud-frame" />
              <div className="bx-hud-row is-bottom">
                <span>Height <span data-hud="alt">0 m</span></span>
                <span>Speed <span data-hud="speed">0.0 m/s</span></span>
                <span>Tilt <span data-hud="tilt">0°</span></span>
              </div>
            </div>
          )}
        </div>
        <div className="bx-panel">
          <div className="bx-choices" role="group" aria-label="Drone controls">
            {has3d && (
              <button type="button" className="bx-choice" aria-pressed={onboard} onClick={toggleView}>
                <Video size={15} aria-hidden="true" /> Camera view
              </button>
            )}
            <button type="button" className="bx-choice" onClick={() => turn(-0.5)} aria-label="Turn the drone left">
              <RotateCcw size={15} aria-hidden="true" /> Left
            </button>
            <button type="button" className="bx-choice" onClick={() => turn(0.5)} aria-label="Turn the drone right">
              <RotateCw size={15} aria-hidden="true" /> Right
            </button>
            {onboard && (
              <>
                <button type="button" className="bx-choice" onClick={() => tilt(0.15)} aria-label="Tilt the camera up">
                  <ChevronUp size={15} aria-hidden="true" /> Up
                </button>
                <button type="button" className="bx-choice" onClick={() => tilt(-0.15)} aria-label="Tilt the camera down">
                  <ChevronDown size={15} aria-hidden="true" /> Down
                </button>
              </>
            )}
            <button type="button" className="bx-choice" aria-pressed={flying} onClick={toggle}>
              {flying ? "Land" : "Take off"}
            </button>
            <button type="button" className="bx-choice" onClick={reset} aria-label="Reset the view">
              <Undo2 size={15} aria-hidden="true" /> Reset
            </button>
          </div>
          <p className="bx-caption">{onboard ? "Drag to steer and tilt the camera. Simulated flight, not real footage." : "Drag to look around. Illustrative model, not a specific aircraft."}</p>
        </div>
      </div>

      {droneWork.some((d) => d.sample) && (
        <SampleNote>Sample aerial footage (public domain / CC0) until my own flights are up. Not my work.</SampleNote>
      )}
      <ul className="bx-aerials">
        {droneWork.map((d) => (
          <li key={d.id} data-reveal>
            {d.placeholder || !d.src ? (
              <Placeholder label={d.title} kind={d.type === "video" ? "Video" : "Photo"} ratio={`${d.width} / ${d.height}`} />
            ) : d.type === "video" ? (
              <video className="bx-video" controls preload="none" playsInline poster={d.poster} aria-label={d.title} style={{ aspectRatio: `${d.width} / ${d.height}` }}>
                <source src={d.src} type="video/mp4" />
              </video>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={d.src} alt={d.alt} loading="lazy" width={d.width} height={d.height} className="bx-aerial-img" />
            )}
            <p className="bx-aerial-t">
              {d.title}
              {(d.location || d.year) && <span className="mono muted small"> · {[d.location, d.year].filter(Boolean).join(" · ")}</span>}
            </p>
            {d.sample && <SampleTag />}
          </li>
        ))}
      </ul>
    </div>
  );
}
