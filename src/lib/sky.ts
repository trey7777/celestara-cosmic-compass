import * as A from "astronomy-engine";
import { STARS, DEEP_SKY } from "./stars";

export type SkyObject = { id: string; name: string; kind: string; az: number; alt: number; mag: number; con: string; ra: number; dec: number };
const BODIES = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"] as const;

function horiz(date: Date, obs: A.Observer, ra: number, dec: number) {
  // Catalogue J2000 coords → of-date equatorial via precession, then horizontal with refraction.
  const vec = A.VectorFromSphere(new A.Spherical(dec, ra * 15, 1), A.MakeTime(date));
  const rot = A.Rotation_EQJ_EQD(A.MakeTime(date));
  const eqd = A.EquatorFromVector(A.RotateVector(rot, vec));
  return A.Horizon(date, obs, eqd.ra, eqd.dec, "normal");
}

export function computeSky(date: Date, lat: number, lon: number): SkyObject[] {
  const obs = new A.Observer(lat, lon, 0);
  const out: SkyObject[] = [];
  for (const s of STARS) {
    const h = horiz(date, obs, s.ra, s.dec);
    out.push({ id: s.name, name: s.name, kind: "Star", az: h.azimuth, alt: h.altitude, mag: s.mag, con: A.Constellation(s.ra, s.dec).name, ra: s.ra, dec: s.dec });
  }
  for (const d of DEEP_SKY) {
    const h = horiz(date, obs, d.ra, d.dec);
    out.push({ id: d.name, name: d.name, kind: d.kind, az: h.azimuth, alt: h.altitude, mag: 4, con: A.Constellation(d.ra, d.dec).name, ra: d.ra, dec: d.dec });
  }
  for (const b of BODIES) {
    const eq = A.Equator(b as A.Body, date, obs, true, true);
    const h = A.Horizon(date, obs, eq.ra, eq.dec, "normal");
    out.push({ id: b, name: b, kind: b === "Sun" || b === "Moon" ? b : "Planet", az: h.azimuth, alt: h.altitude, mag: b === "Sun" ? -26 : b === "Moon" ? -12 : A.Illumination(b as A.Body, date).mag, con: A.Constellation(eq.ra, eq.dec).name, ra: eq.ra, dec: eq.dec });
  }
  return out;
}

/** Great-circle angle (degrees) between two alt/az directions. */
export function angularSep(az1: number, alt1: number, az2: number, alt2: number) {
  const r = Math.PI / 180;
  const c = Math.sin(alt1 * r) * Math.sin(alt2 * r) + Math.cos(alt1 * r) * Math.cos(alt2 * r) * Math.cos((az1 - az2) * r);
  return Math.acos(Math.min(1, Math.max(-1, c))) / r;
}

/** Constellation (IAU boundaries, all 88) at a given alt/az pointing direction. */
export function constellationAt(date: Date, lat: number, lon: number, az: number, alt: number) {
  const obs = new A.Observer(lat, lon, 0);
  const t = A.MakeTime(date);
  const hor = A.VectorFromHorizon(new A.Spherical(alt, az, 1), t, "normal");
  const eqj = A.EquatorFromVector(A.RotateVector(A.Rotation_HOR_EQJ(t, obs), hor));
  return { ...A.Constellation(eqj.ra, eqj.dec), ra: eqj.ra, dec: eqj.dec };
}
