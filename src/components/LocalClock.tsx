"use client";

import { useEffect, useState } from "react";

/**
 * A live HH:MM:SS clock in a given IANA time zone. The server can't know the time a visitor
 * arrives, so it renders dashes and the browser fills them in.
 */
export function LocalClock({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    const tick = () => setNow(fmt.format(new Date()));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [timeZone]);

  return <time className="clock">{now ?? "--:--:--"}</time>;
}
