import type { MetadataRoute } from "next";

// Lets people add the site to their phone's home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jobs in NigerMx",
    short_name: "NigerMx Jobs",
    description: "Verified jobs across all 25 LGAs of Niger State.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F7FA",
    theme_color: "#0F2A44",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
