import { useEffect, useState } from "react";
export function useObserver() {
  const [loc, setLoc] = useState<{ lat: number; lon: number } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (!navigator.geolocation) return setErr("Location unavailable");
    navigator.geolocation.getCurrentPosition((p) => setLoc({ lat: p.coords.latitude, lon: p.coords.longitude }), (e) => setErr(e.message || "Location denied"));
  }, []);
  return { loc, err };
}
