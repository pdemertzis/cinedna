import { shareCard } from "@/lib/shareCard";

export const runtime = "edge";

export const GET = (request) => shareCard(request, { width: 1200, height: 630 });
