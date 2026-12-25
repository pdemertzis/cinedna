import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { ACCOUNTS_ENABLED } from "@/lib/features";

export default function AuthPage() {
  if (!ACCOUNTS_ENABLED) redirect("/");
  return <AuthForm />;
}
