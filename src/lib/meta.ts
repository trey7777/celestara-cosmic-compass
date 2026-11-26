import share from "@/assets/celestara-share.png.asset.json";
const shareImage = `https://celestara-cosmic-compass.lovable.app${share.url}`;
export const meta = (title: string, description: string) => ({ meta: [
  { title: `${title} — CELESTARA` }, { name: "description", content: description },
  { property: "og:title", content: `${title} — CELESTARA` }, { property: "og:description", content: description },
  { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  { property: "og:image", content: shareImage }, { name: "twitter:image", content: shareImage },
  { property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" },
  { property: "og:image:alt", content: "CELESTARA celestial compass — The universe is the map." },
] });
