import { createFileRoute } from "@tanstack/react-router";
import { LiveSky } from "@/components/LiveSky";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Live Sky — CELESTARA" },
    { name: "description", content: "Point your phone at the sky to identify stars, planets and constellations in real time." },
    { property: "og:title", content: "Live Sky — CELESTARA" },
    { property: "og:description", content: "Real-time celestial camera and targeting instrument." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LiveSky,
});
