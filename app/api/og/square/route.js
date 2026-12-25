import { shareCard } from "@/lib/shareCard";

export const runtime = "edge";

export const GET = (request) => shareCard(request, { width: 1080, height: 1080 });
