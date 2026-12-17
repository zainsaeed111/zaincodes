"use client";

import { useEffect, useMemo, useState } from "react";

const cities = [
  ["Berlin", "Europe/Berlin"],
  ["Dubai", "Asia/Dubai"],
  ["London", "Europe/London"],
  ["New York", "America/New_York"],
  ["Singapore", "Asia/Singapore"],
  ["Sydney", "Australia/Sydney"],
  ["Tallinn", "Europe/Tallinn"],
  ["Toronto", "America/Toronto"],
] as const;

const lahoreTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function ClockTime({ now, format }: { now: Date | null; format: Intl.DateTimeFormat }) {
  return <time dateTime={now?.toISOString()}>{now ? format.format(now) : "––:––"}</time>;
}

export function LahoreClock() {
  const now = useClock();
  return <span>Remote · <ClockTime now={now} format={lahoreTime} /> PKT (UTC+5)</span>;
}

export function TimeZoneHelper() {
  const now = useClock();
  const [selected, setSelected] = useState("Europe/London");
  const city = cities.find((entry) => entry[1] === selected)?.[0];
  const cityTime = useMemo(() => new Intl.DateTimeFormat("en-GB", {
    timeZone: selected, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }), [selected]);

  return (
    <div className="time-helper">
      <label htmlFor="contact-time-zone">Compare local times</label>
      <select id="contact-time-zone" value={selected} onChange={(event) => setSelected(event.target.value)}>
        {cities.map(([name, zone]) => <option key={zone} value={zone}>{name}</option>)}
      </select>
      <dl className="mono-label">
        <div><dt>{city}</dt><dd><ClockTime now={now} format={cityTime} /></dd></div>
        <div><dt>Your Team Time (PKT)</dt><dd><ClockTime now={now} format={lahoreTime} /> UTC+5</dd></div>
      </dl>
    </div>
  );
}
