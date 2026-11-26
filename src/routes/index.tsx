import { createFileRoute } from "@tanstack/react-router";
import { LiveSky } from "@/components/LiveSky";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => meta("Live Sky", "Explore real stars and planets, create your celestial identity, and journey through CELESTARA’s Seven Spheres."),
  component: LiveSky,
});
