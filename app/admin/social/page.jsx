import { notFound } from "next/navigation";
import SocialDashboard from "@/components/SocialDashboard";
import { SOCIAL_POSTING_ENABLED } from "@/lib/features";

export default function AdminSocialPage() {
  if (!SOCIAL_POSTING_ENABLED) notFound();
  return <SocialDashboard />;
}
