"use client";

import { useState } from "react";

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

export function LahoreClock() {
  return <span>Remote · Pakistan (UTC+5)</span>;
}

export function TimeZoneHelper() {
  const [selected, setSelected] = useState("Europe/London");
  const city = cities.find((entry) => entry[1] === selected)?.[0];
  const offset = new Intl.DateTimeFormat("en-GB", {
    timeZone: selected,
    timeZoneName: "shortOffset",
  })
    .formatToParts(new Date())
    .find((part) => part.type === "timeZoneName")?.value;
  return (
    <div className="time-helper">
      <label htmlFor="contact-time-zone">Compare time zones</label>
      <select id="contact-time-zone" value={selected} onChange={(event) => setSelected(event.target.value)}>
        {cities.map(([name, zone]) => <option key={zone} value={zone}>{name}</option>)}
      </select>
      <dl className="mono-label">
        <div><dt>{city}</dt><dd>{offset ?? ""}</dd></div>
        <div><dt>Your Team Time</dt><dd>Pakistan (UTC+5)</dd></div>
      </dl>
    </div>
  );
}
