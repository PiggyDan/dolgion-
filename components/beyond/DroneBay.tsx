"use client";

import { useState } from "react";
import { RotateCcw, RotateCw, Undo2 } from "lucide-react";
import { droneNote, droneWork } from "@/data/creative";
import CreativeSlot, { useControl } from "./CreativeSlot";
import Placeholder, { SampleCredit, SampleNote } from "./Placeholder";

export default function DroneBay() {
  const control = useControl();
  const [flying, setFlying] = useState(false);
  const turn = (d: number) => {
    control.current.yaw += d;
    control.current.invalidate?.();
  };
  const reset = () => {
    control.current.yaw = 0;
    control.current.pitch = 0;
    control.current.invalidate?.();
  };
  const toggle = () => {
    const next = !flying;
    setFlying(next);
    control.current.spin = next ? 1 : 0;
    control.current.invalidate?.();
  };

  return (
    <div className="bx-drone">
      <div className="bx-split">
        <div className="bx-panel" data-reveal>
          <p className="bx-panel-label mono" id="drone-label">
            The aircraft
          </p>
          <p className="bx-caption">{droneNote}</p>
          <div className="bx-choices" role="group" aria-labelledby="drone-label">
            <button type="button" className="bx-choice" onClick={() => turn(-0.5)} aria-label="Turn the drone left">
              <RotateCcw size={15} aria-hidden="true" /> Left
            </button>
            <button type="button" className="bx-choice" onClick={() => turn(0.5)} aria-label="Turn the drone right">
              <RotateCw size={15} aria-hidden="true" /> Right
            </button>
            <button type="button" className="bx-choice" aria-pressed={flying} onClick={toggle}>
              {flying ? "Land" : "Take off"}
            </button>
            <button type="button" className="bx-choice" onClick={reset} aria-label="Reset the view">
              <Undo2 size={15} aria-hidden="true" /> Reset
            </button>
          </div>
          <p className="bx-hint mono">Drag the model to look around it. Illustrative model, not a specific aircraft.</p>
        </div>
        <CreativeSlot scene="drone" className="bx-stage" draggable control={control} />
      </div>

      {droneWork.some((d) => d.sample) && (
        <SampleNote>Sample aerial footage (public domain / CC0, credited under each) until my own flights are up. Not my work.</SampleNote>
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
            {d.sample && <SampleCredit sample={d.sample} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
