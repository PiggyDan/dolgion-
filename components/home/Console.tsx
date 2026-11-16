"use client";

import { Fragment, useRef, useState, type ReactNode } from "react";
import { useData, type Data } from "./i18n";

// A small PowerShell-style console over the skills data. The plain skill list sits beside it,
// so nothing depends on using the console.

const SHORT = ["Infra", "Network", "ERP", "Software", "Ops"];

function findGroup(arg: string, { skills }: Data) {
  const a = arg.trim().toLowerCase().replace(/^["']|["']$/g, "");
  if (!a) return -1;
  const n = Number(a);
  if (n >= 1 && n <= skills.length) return n - 1;
  return skills.findIndex((s, i) => SHORT[i].toLowerCase().startsWith(a) || s.group.toLowerCase().includes(a));
}

type Out = { cmd: string; out: ReactNode };

function groupOut(i: number, { skills }: Data): ReactNode {
  const g = skills[i];
  return (
    <>
      <div className="ps-kv">
        <span>Group</span>: {g.group}
      </div>
      <div className="ps-kv">
        <span>Context</span>: {g.context}
      </div>
      <div className="ps-head">Name</div>
      <div className="ps-rule">----</div>
      <ul className="ps-items">
        {g.items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </>
  );
}

function listOut({ skills }: Data): ReactNode {
  return (
    <>
      <div className="ps-dim">    Directory: C:\Users\Dolgion\Skills</div>
      <div className="ps-table">
        <span className="ps-head">#</span>
        <span className="ps-head">Count</span>
        <span className="ps-head">Name</span>
        <span className="ps-rule">-</span>
        <span className="ps-rule">-----</span>
        <span className="ps-rule">----</span>
        {skills.map((s, i) => (
          <Fragment key={s.group}>
            <span>{i + 1}</span>
            <span>{s.items.length}</span>
            <span>{s.group}</span>
          </Fragment>
        ))}
      </div>
      <div className="ps-dim">Tip: Get-Skills -Group Network</div>
    </>
  );
}

function helpOut({ t: T }: Data): ReactNode {
  return (
    <div className="ps-table ps-table-2">
      {T.psHelp.map(([c, d]) => (
        <Fragment key={c}>
          <span className="ps-cmd">{c}</span>
          <span className="ps-dim">{d}</span>
        </Fragment>
      ))}
    </div>
  );
}

function run(raw: string, D: Data): Out | null {
  const cmd = raw.trim();
  const lc = cmd.toLowerCase();
  if (!cmd) return { cmd: "", out: null };
  if (lc === "cls" || lc === "clear" || lc === "clear-host") return null;
  if (lc === "help" || lc === "get-help" || lc === "?") return { cmd, out: helpOut(D) };
  if (lc === "whoami") return { cmd, out: <div>{`gk\\dolgion  ·  ${D.me.positioning[0]}, ${D.me.location}`}</div> };
  if (["dir", "ls", "get-childitem", "gci", "get-skills"].includes(lc)) return { cmd, out: listOut(D) };
  const m = lc.match(/^(?:get-skills|gs)\s+(?:-group\s+)?(.+)$/) ?? lc.match(/^(?:cd|cat|type)\s+(.+)$/);
  if (m) {
    const i = findGroup(m[1], D);
    if (i >= 0) return { cmd, out: groupOut(i, D) };
    return { cmd, out: <div className="ps-err">{`Get-Skills : ${D.t.psNoGroup} '${m[1]}'. Try: ${SHORT.join(", ")}`}</div> };
  }
  const word = cmd.split(/\s+/)[0];
  return {
    cmd,
    out: (
      <div className="ps-err">
        {`${word} : The term '${word}' is not recognized as the name of a cmdlet, function, script file, or operable program.`}
        <br />
        {D.t.psTry}
      </div>
    ),
  };
}

export default function Console() {
  const D = useData();
  const [entries, setEntries] = useState<Out[] | null>(null);
  const [input, setInput] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const shown = entries ?? [{ cmd: "Get-Skills", out: listOut(D) }];

  const exec = (c: string) => {
    const r = run(c, D);
    setEntries(r ? [r] : []);
    if (c.trim()) setHist((h) => [c, ...h].slice(0, 30));
    setHi(-1);
    setInput("");
  };

  return (
    <div className="console">
      <p className="console-lead">
        {D.t.skills.console} <code>help</code>
      </p>
      <div className="ps-win" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
        <div className="ps-title">
          <span className="ps-icon" aria-hidden="true">
            &gt;_
          </span>
          Windows PowerShell
          <span className="ps-btns" aria-hidden="true">
            <i>&#8212;</i>
            <i>&#9744;</i>
            <i>&#10005;</i>
          </span>
        </div>
        <div className="ps-body" aria-live="polite">
          {shown.map((e, i) => (
            <div key={i} className="ps-entry">
              {e.cmd && (
                <div>
                  <span className="ps-prompt">PS C:\Users\Dolgion&gt;</span> <span className="ps-cmd">{e.cmd}</span>
                </div>
              )}
              {e.out}
            </div>
          ))}
          <form
            className="ps-line"
            onSubmit={(ev) => {
              ev.preventDefault();
              exec(input);
            }}
          >
            <label htmlFor="ps-in" className="ps-prompt">
              PS C:\Users\Dolgion&gt;
            </label>
            <input
              id="ps-in"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" && hist.length) {
                  e.preventDefault();
                  const n = Math.min(hi + 1, hist.length - 1);
                  setHi(n);
                  setInput(hist[n]);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const n = hi - 1;
                  setHi(Math.max(-1, n));
                  setInput(n >= 0 ? hist[n] : "");
                } else if (e.key === "Tab" && input) {
                  const opts = ["Get-Skills", ...SHORT.map((s) => `Get-Skills -Group ${s}`), "help", "whoami", "cls"];
                  const hit = opts.find((o) => o.toLowerCase().startsWith(input.toLowerCase()) && o.length > input.length);
                  if (hit) {
                    e.preventDefault();
                    setInput(hit);
                  }
                }
              }}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              aria-label="PowerShell command"
            />
          </form>
        </div>
      </div>
      <div className="ps-chips">
        <button type="button" onClick={() => exec("Get-Skills")}>
          Get-Skills
        </button>
        {SHORT.map((s) => (
          <button type="button" key={s} onClick={() => exec(`Get-Skills -Group ${s}`)}>
            -Group {s}
          </button>
        ))}
      </div>
    </div>
  );
}
