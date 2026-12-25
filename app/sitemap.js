import { SITE_URL } from "@/lib/siteUrl";

const PAGES = [
  { path: "/", priority: 1.0 },
  { path: "/?lang=en", priority: 1.0 },
  { path: "/onboarding", priority: 0.8 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
];

export default function sitemap() {
  return PAGES.map(({ path, priority }) => ({ url: `${SITE_URL}${path}`, priority }));
}
