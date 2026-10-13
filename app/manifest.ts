import type { MetadataRoute } from "next"

// Makes the app installable ("Add to Home Screen").
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "IRTH Coffee",
    short_name: "IRTH Coffee",
    start_url: "/",
    display: "standalone",
    background_color: "#F3E9D7",
    theme_color: "#F3E9D7",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }
}
