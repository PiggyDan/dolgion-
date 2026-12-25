"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ulaanbaatar", hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** Current time in Ulaanbaatar. Filled in on the client, so the static HTML never disagrees with it. */
export default function LocalClock() {
  const [now, setNow] = useState("--:--:--");
  useEffect(() => {
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="hx-clock">
      <span className="sr-only">Local time in Ulaanbaatar: </span>[ <i aria-hidden="true" /> {now} ]
    </span>
  );
}
