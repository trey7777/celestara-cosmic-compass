import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, CameraOff, Crosshair, Lock, MapPin, Smartphone, BrainCircuit } from "lucide-react";
import { computeSky, angularSep, constellationAt, type SkyObject } from "@/lib/sky";
import { LINES } from "@/lib/stars";
import { game, useGame } from "@/lib/game";
import { SPHERES } from "@/lib/content";
import { Link } from "@tanstack/react-router";
import { setSkySession } from "@/lib/sky-session";
import { Button } from "@/components/ui/button";

type Loc = { lat: number; lon: number; acc?: number; source: "GPS" | "Manual" };
const D = Math.PI / 180;
type V = [number, number, number];
const FOV = 60;

function vec(az: number, alt: number): V { return [Math.sin(az * D) * Math.cos(alt * D), Math.cos(az * D) * Math.cos(alt * D), Math.sin(alt * D)]; }
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** W3C device orientation (alpha relative to north) → pointing direction of the rear camera. */
function orientationToAzAlt(alpha: number, beta: number, gamma: number) {
  const [cA, sA, cB, sB, cG, sG]: number[] & [number, number, number, number, number, number] = [Math.cos(alpha * D), Math.sin(alpha * D), Math.cos(beta * D), Math.sin(beta * D), Math.cos(gamma * D), Math.sin(gamma * D)];
  const dx = -(cA * sG + sA * sB * cG), dy = -(sA * sG - cA * sB * cG), dz = -cB * cG;
  return { az: (Math.atan2(dx, dy) / D + 360) % 360, alt: Math.asin(Math.max(-1, Math.min(1, dz))) / D };
}

export function LiveSky() {
  const g = useGame();
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [loc, setLoc] = useState<Loc | null>(null);
  const [locErr, setLocErr] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [view, setView] = useState({ az: 180, alt: 30 });
  const [sensor, setSensor] = useState<{ on: boolean; abs: boolean; acc?: number }>({ on: false, abs: false });
  const [cam, setCam] = useState(false);
  const [lockId, setLockId] = useState<string | null>(null);
  const [manual, setManual] = useState({ lat: "", lon: "" });

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 5000); return () => clearInterval(t); }, []);
  useEffect(() => { game.award("open-sky", "Archive", "Recovered Transmission 0", 10); }, []);

  const requestGps = () => {
    if (!navigator.geolocation) return setLocErr("GPS not supported on this device");
    navigator.geolocation.watchPosition(
      (p) => { setLoc({ lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, source: "GPS" }); setLocErr(null); },
      (e) => setLocErr(e.message || "Location denied"), { enableHighAccuracy: true },
    );
  };
  useEffect(() => { requestGps(); }, []);

  const startSensors = async () => {
    const DOE = (window as any).DeviceOrientationEvent;
    if (DOE?.requestPermission) { const r = await DOE.requestPermission(); if (r !== "granted") return; }
    const handler = (e: DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number }) => {
      if (e.alpha == null || e.beta == null || e.gamma == null) return;
      let alpha = e.alpha; let abs = e.absolute;
      if (e.webkitCompassHeading != null) { alpha = 360 - e.webkitCompassHeading; abs = true; }
      setView(orientationToAzAlt(alpha, e.beta, e.gamma));
      setSensor({ on: true, abs: !!abs, ...(e.webkitCompassAccuracy != null ? { acc: e.webkitCompassAccuracy } : {}) });
    };
    const w = window as any;
    if ("ondeviceorientationabsolute" in w) w.addEventListener("deviceorientationabsolute" as any, handler);
    else w.addEventListener("deviceorientation", handler as any);
    setSensor((s) => ({ ...s, on: true }));
  };

  const toggleCam = async () => {
    if (cam) { (video.current?.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop()); setCam(false); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); if (video.current) { video.current.srcObject = s; await video.current.play(); } setCam(true); } catch { setCam(false); }
  };

  const sky = useMemo(() => (loc ? computeSky(now, loc.lat, loc.lon) : []), [loc, now]);
  const byName = useMemo(() => Object.fromEntries(sky.map((o) => [o.id, o])), [sky]);
  const pointedCon = useMemo(() => (loc ? constellationAt(now, loc.lat, loc.lon, view.az, view.alt) : null), [loc, now, view]);
  const nearest = useMemo(() => {
    let best: (SkyObject & { sep: number }) | null = null;
    for (const o of sky) { if (o.kind === "Sun" && o.alt < -1) continue; const s = angularSep(view.az, view.alt, o.az, o.alt); if (s < 4 && (!best || s < best.sep)) best = { ...o, sep: s }; }
    return best;
  }, [sky, view]);
  const locked = lockId ? byName[lockId] : null;
  const dev = locked ? angularSep(view.az, view.alt, locked.az, locked.alt) : null;
  const align = dev == null ? 0 : Math.max(0, 1 - dev / 30);
  const isLocked = dev != null && dev < 1.5;
  useEffect(() => {
    if (loc) setSkySession({ lat: loc.lat, lon: loc.lon, source: loc.source }, locked?.name ?? nearest?.name ?? pointedCon?.name ?? "");
  }, [loc, locked?.name, nearest?.name, pointedCon?.name]);

  // Rewards (each unique once)
  useEffect(() => {
    if (!pointedCon || view.alt < 0) return;
    game.award(`con:${pointedCon.symbol}`, "Constellation", `Identified ${pointedCon.name}`, 25, 5);
  }, [pointedCon?.symbol]);
  useEffect(() => {
    if (nearest && nearest.sep < 2 && nearest.alt > 0) game.award(`obj:${nearest.id}`, nearest.kind, `Identified ${nearest.name}`, nearest.kind === "Star" ? 10 : 30, 2);
  }, [nearest?.id]);
  useEffect(() => {
    if (isLocked && locked && locked.alt > 0) game.award(`lock:${locked.id}`, "Target lock", `Target lock on ${locked.name}`, 20, 5);
  }, [isLocked, locked?.id]);

  // Drag to look (desktop / no sensors)
  const drag = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY }; };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || sensor.on) return;
    const w = canvas.current!.clientWidth; const k = FOV / w;
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y; drag.current = { x: e.clientX, y: e.clientY };
    setView((v) => ({ az: (v.az - dx * k + 360) % 360, alt: Math.max(-89, Math.min(89, v.alt + dy * k)) }));
  };

  useEffect(() => {
    const c = canvas.current; if (!c) return;
    const dpr = Math.min(window.devicePixelRatio, 2); const W = c.clientWidth, H = c.clientHeight;
    c.width = W * dpr; c.height = H * dpr; const ctx = c.getContext("2d")!; ctx.scale(dpr, dpr); ctx.clearRect(0, 0, W, H);
    const cs = getComputedStyle(document.documentElement);
    const col = (v: string) => cs.getPropertyValue(v).trim();
    const cyan = col("--primary"), gold = col("--gold"), violet = col("--violet"), silver = col("--silver"), muted = col("--muted-foreground");
    const d = vec(view.az, view.alt); const r = norm(cross(d, [0, 0, 1])); const u = cross(r, d);
    const f = W / 2 / Math.tan((FOV / 2) * D);
    const proj = (az: number, alt: number): [number, number] | null => { const p = vec(az, alt); const z = dot(p, d); if (z <= 0.05) return null; return [W / 2 + (f * dot(p, r)) / z, H / 2 - (f * dot(p, u)) / z]; };
    // horizon + ground
    ctx.lineWidth = 1;
    ctx.strokeStyle = gold; ctx.globalAlpha = 0.6; ctx.beginPath(); let started = false;
    for (let a = 0; a <= 360; a += 2) { const p = proj(a, 0); if (!p) { started = false; continue; } if (!started) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); started = true; }
    ctx.stroke(); ctx.globalAlpha = 1;
    ctx.font = "10px JetBrains Mono"; ctx.textAlign = "center";
    for (let a = 0; a < 360; a += 15) { const p = proj(a, 0); if (!p) continue; const card = ({ 0: "N", 90: "E", 180: "S", 270: "W" } as any)[a]; ctx.fillStyle = card ? gold : muted; ctx.fillText(card ?? String(a), p[0], p[1] + 14); ctx.fillRect(p[0], p[1] - 3, 1, 6); }
    // constellation lines
    for (const [name, segs] of Object.entries(LINES)) {
      const hl = pointedCon?.name === name;
      ctx.strokeStyle = hl ? cyan : violet; ctx.globalAlpha = hl ? 0.95 : 0.45; ctx.lineWidth = hl ? 1.6 : 1;
      let cx = 0, cy = 0, n = 0;
      for (const [a, b] of segs) { const A = byName[a], B = byName[b]; if (!A || !B) continue; const pa = proj(A.az, A.alt), pb = proj(B.az, B.alt); if (!pa || !pb) continue; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); cx += pa[0]; cy += pa[1]; n++; }
      if (n) { ctx.globalAlpha = hl ? 1 : 0.6; ctx.fillStyle = hl ? cyan : violet; ctx.font = "11px Cinzel"; ctx.fillText(name.toUpperCase(), cx / n, cy / n - 10); }
    }
    ctx.globalAlpha = 1; ctx.font = "10px Sora";
    // objects
    for (const o of sky) {
      const p = proj(o.az, o.alt); if (!p || p[0] < -20 || p[0] > W + 20 || p[1] < -20 || p[1] > H + 20) continue;
      const below = o.alt < 0; ctx.globalAlpha = below ? 0.3 : 1;
      if (o.kind === "Star") { const rad = Math.max(1, 3.6 - o.mag * 0.9); ctx.fillStyle = silver; ctx.beginPath(); ctx.arc(p[0], p[1], rad, 0, 7); ctx.fill(); if (o.mag < 1.6) { ctx.fillStyle = muted; ctx.fillText(o.name, p[0], p[1] - rad - 4); } }
      else if (o.kind === "Planet" || o.kind === "Moon" || o.kind === "Sun") { ctx.strokeStyle = gold; ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(p[0], p[1], o.kind === "Planet" ? 4 : 9, 0, 7); o.kind === "Planet" ? ctx.fill() : ctx.stroke(); ctx.fillText(o.name, p[0], p[1] - 12); }
      else { ctx.strokeStyle = cyan; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = cyan; ctx.fillText(o.name, p[0], p[1] + 16); }
    }
    ctx.globalAlpha = 1;
    // lock target marker + vector laser
    if (locked) { const p = proj(locked.az, locked.alt); if (p) { ctx.strokeStyle = isLocked ? gold : cyan; ctx.lineWidth = 1.5; ctx.strokeRect(p[0] - 14, p[1] - 14, 28, 28); } }
    const grad = ctx.createLinearGradient(W / 2, H, W / 2, H / 2); grad.addColorStop(0, "transparent"); grad.addColorStop(1, cyan);
    ctx.strokeStyle = grad; ctx.lineWidth = 3; ctx.shadowColor = cyan; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(W / 2, H); ctx.lineTo(W / 2, H / 2 + 18); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.strokeStyle = cyan; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(W / 2, H / 2, 18, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 - 28, H / 2); ctx.lineTo(W / 2 - 10, H / 2); ctx.moveTo(W / 2 + 10, H / 2); ctx.lineTo(W / 2 + 28, H / 2); ctx.stroke();
  });

  const recent = g.log.slice(0, 4);
  const sphereIdx = g.spheres.length;

  if (!loc) return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <MapPin className="mx-auto mb-4 h-10 w-10 text-primary" strokeWidth={1} />
      <h1 className="text-xl">Establish observer origin</h1>
      <p className="mt-2 text-sm text-muted-foreground">Sky positions are calculated for your exact location and time. Nothing is guessed.</p>
      {locErr && <p className="mt-3 text-xs text-destructive">{locErr}</p>}
      <button onClick={requestGps} className="mt-6 w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground glow-cyan">Use my GPS</button>
      <div className="mt-6 label-mono">or enter coordinates</div>
      <div className="mt-2 flex gap-2">
        <input className="w-full rounded-md border bg-input/20 px-2 py-2 text-sm" placeholder="Latitude" value={manual.lat} onChange={(e) => setManual({ ...manual, lat: e.target.value })} />
        <input className="w-full rounded-md border bg-input/20 px-2 py-2 text-sm" placeholder="Longitude" value={manual.lon} onChange={(e) => setManual({ ...manual, lon: e.target.value })} />
        <button className="rounded-md border px-3 text-sm" onClick={() => { const lat = +manual.lat, lon = +manual.lon; if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && manual.lat && manual.lon) setLoc({ lat, lon, source: "Manual" }); }}>Set</button>
      </div>
    </div>
  );

  return (
    <div className="relative h-[calc(100dvh-7.5rem)] overflow-hidden md:h-[calc(100dvh-3.25rem)]">
      <video ref={video} playsInline muted className={`absolute inset-0 h-full w-full object-cover ${cam ? "" : "hidden"}`} />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-none" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)} />

      <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1">
        <span className="label-mono rounded border bg-background/70 px-2 py-0.5">{cam ? "● Camera: live view" : "○ Camera off"}</span>
        <span className="label-mono rounded border bg-background/70 px-2 py-0.5 text-accent-foreground">Overlay: calculated from catalogue</span>
      </div>

      <div className="absolute right-2 top-2 flex flex-col gap-2">
        <Button asChild variant="outline" size="icon"><Link to="/intelligence" title="CELESTARA Intelligence" aria-label="Ask about this sky"><BrainCircuit /></Link></Button>
        <button aria-label="Toggle camera" onClick={toggleCam} className="holo p-2">{cam ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}</button>
        <button aria-label="Use motion sensors" onClick={startSensors} className={`holo p-2 ${sensor.on ? "text-primary" : ""}`}><Smartphone className="h-4 w-4" /></button>
      </div>

      <div className="absolute inset-x-2 bottom-2 grid gap-2 md:left-auto md:w-96">
        <div className="holo p-3 font-mono text-[11px]">
          <div className="label-mono mb-1 text-primary">Vector engine</div>
          <div className="grid grid-cols-3 gap-x-2 gap-y-1">
            <span>AZ {view.az.toFixed(1)}°</span><span>EL {view.alt.toFixed(1)}°</span><span>BRG {Math.round(view.az)}° {["N","NE","E","SE","S","SW","W","NW"][Math.round(view.az / 45) % 8]}</span>
            <span className="col-span-2">{loc.lat.toFixed(4)}, {loc.lon.toFixed(4)}</span><span>{loc.source === "GPS" ? `±${Math.round(loc.acc ?? 0)}m` : "manual"}</span>
            <span className="col-span-3 text-muted-foreground">Sensors: {sensor.on ? (sensor.abs ? `compass absolute${sensor.acc != null ? ` ±${Math.round(sensor.acc)}°` : ""}` : "relative — calibrate (figure-8)") : "off · drag to look"}</span>
          </div>
          <div className="mt-2 border-t pt-2">
            <span className="text-muted-foreground">Pointing at </span><span className="text-primary">{pointedCon?.name ?? "—"}</span>
            {nearest && <> · <span className="text-gold">{nearest.name}</span> <span className="text-muted-foreground">({nearest.kind}, {nearest.sep.toFixed(1)}°)</span></>}
            {nearest && nearest.id !== lockId && <button onClick={() => setLockId(nearest.id)} className="ml-2 inline-flex items-center gap-1 rounded border border-primary px-2 py-0.5 text-primary"><Crosshair className="h-3 w-3" />Target lock</button>}
          </div>
          {locked && dev != null && (
            <div className="mt-2 border-t pt-2">
              <div className="flex justify-between"><span className={isLocked ? "text-gold" : "text-primary"}><Lock className="mr-1 inline h-3 w-3" />{locked.name}</span><span>{isLocked ? "LOCKED" : "ACQUIRING"}</span></div>
              <div className="my-1 h-1.5 overflow-hidden rounded bg-muted"><div className={`h-full ${isLocked ? "bg-gold glow-gold" : "bg-primary"}`} style={{ width: `${align * 100}%` }} /></div>
              <div className="flex justify-between text-muted-foreground"><span>{Math.round(align * 100)}% · Δ{dev.toFixed(2)}°</span><span>ALT {locked.alt.toFixed(1)}° {locked.alt > 0 ? "above horizon" : "below horizon"}</span></div>
              <button onClick={() => setLockId(null)} className="mt-1 text-muted-foreground underline">release</button>
            </div>
          )}
        </div>
        <div className="holo flex items-center justify-between gap-2 p-2 text-[11px]">
          <div className="min-w-0 truncate"><span className="label-mono">Recent </span>{recent.map((e) => e.label.replace("Identified ", "")).join(" · ") || "Point at the sky"}</div>
          <Link to="/spheres" className="flex shrink-0 gap-0.5" aria-label="Sphere progress">{SPHERES.map((s, i) => <span key={s.id} className={`h-2 w-2 rounded-full ${i < sphereIdx ? "bg-gold" : "bg-muted"}`} />)}</Link>
        </div>
      </div>
    </div>
  );
}
