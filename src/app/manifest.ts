import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Livinova Sri Lanka",
    short_name: "Livinova",
    description:
      "Shop 378+ Home, Kitchen, Beauty, Baby & Tech essentials in Sri Lanka with 1-tap WhatsApp ordering.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#4f46e5",
    icons: [
      {
        src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='%234f46e5'/><text x='50' y='67' font-family='sans-serif' font-size='56' font-weight='900' fill='white' text-anchor='middle'>L</text><circle cx='76' cy='64' r='8' fill='%23fbbf24'/></svg>",
        sizes: "192x192",
        type: "image/svg+xml",
      },
    ],
  };
}
