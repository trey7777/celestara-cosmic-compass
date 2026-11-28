import * as A from "astronomy-engine";
import { computeSky, type SkyObject } from "./sky";

const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
export const compass = (az: number) => DIRS[Math.round(az / 45) % 8] ?? "N";
export function moonPhaseName(angle: number) {
  const names = ["New Moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full Moon", "Waning gibbous", "Last quarter", "Waning crescent"];
  return names[Math.round(angle / 45) % 8] ?? "New Moon";
}
/** One factual line per object. Anything under the horizon is marked so it is never described as visible. */
export function describeObject(o: SkyObject) {
  const where = o.alt > 0 ? `ABOVE HORIZON, altitude ${o.alt.toFixed(1)}°, azimuth ${o.az.toFixed(0)}° (${compass(o.az)})` : `BELOW HORIZON (altitude ${o.alt.toFixed(1)}°) — not visible now`;
  return `${o.name} [${o.kind}] in ${o.con}: ${where}; magnitude ${o.mag.toFixed(1)}; RA ${o.ra.toFixed(2)}h, Dec ${o.dec.toFixed(1)}°`;
}
export function lightLevel(sunAlt: number) {
  return sunAlt > 0 ? "daytime — stars and most planets are washed out by sunlight" : sunAlt > -6 ? "civil twilight — only the brightest objects show" : sunAlt > -18 ? "twilight — bright stars and planets show" : "night — dark sky";
}
/** Calculated sky summary for a place and time, used as the Intelligence's only source of positions. */
export function skyBrief(date: Date, lat: number, lon: number, focus: string[] = []) {
  const sky = computeSky(date, lat, lon);
  const sun = sky.find((o) => o.id === "Sun");
  const moon = sky.find((o) => o.id === "Moon");
  const lines = [`Calculated for ${date.toISOString().slice(0, 16)} UTC at latitude ${lat.toFixed(1)}°, longitude ${lon.toFixed(1)}° (astronomy-engine; atmospheric refraction included; weather and obstructions unknown).`];
  if (sun) lines.push(`Sun altitude ${sun.alt.toFixed(1)}°: ${lightLevel(sun.alt)}.`);
  if (moon) lines.push(`${describeObject(moon)}; phase ${moonPhaseName(A.MoonPhase(date))}, ${Math.round(A.Illumination("Moon" as A.Body, date).phase_fraction * 100)}% lit.`);
  lines.push("Planets:", ...sky.filter((o) => o.kind === "Planet").map(describeObject));
  const up = sky.filter((o) => o.alt > 0);
  lines.push("Brightest catalogue stars above the horizon:", ...up.filter((o) => o.kind === "Star").sort((a, b) => a.mag - b.mag).slice(0, 12).map(describeObject));
  const deep = up.filter((o) => !["Star", "Planet", "Sun", "Moon"].includes(o.kind));
  if (deep.length) lines.push("Deep-sky objects above the horizon:", ...deep.map(describeObject));
  const wanted = focus.map((f) => sky.find((o) => o.name.toLowerCase() === f.toLowerCase())).filter((o): o is SkyObject => !!o);
  if (wanted.length) lines.push("Objects the player is asking about:", ...wanted.map(describeObject));
  return lines.join("\n");
}
