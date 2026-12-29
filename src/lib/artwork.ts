import artworkMap from "@/data/artwork.json";

const ART = artworkMap as Record<string, string>;

export const ARTWORK_KEYS = Object.keys(ART).sort();

export function getArtworkDataUri(iconKey?: string): string {
  if (iconKey && ART[iconKey]) {
    return ART[iconKey];
  }
  const firstKey = Object.keys(ART)[0];
  return ART[firstKey] || "";
}
