import { RiverLoader } from "@/components/river-loader";

// Shown by Next.js while a page's server data is genuinely loading (mainly when moving
// between pages). The header, footer and navigation stay usable around it, and it is
// replaced as soon as the page is ready. Pages with their own content-shaped skeletons
// keep using those.
export default function Loading() {
  return <RiverLoader />;
}
