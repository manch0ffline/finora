import { AuthForm } from "@/components/auth/auth-form";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Update password",
  description: "Set a new password for your Finora account.",
  path: "/update-password",
  noIndex: true,
});

export default function UpdatePasswordPage() {
  return <AuthForm mode="update-password" />;
}
