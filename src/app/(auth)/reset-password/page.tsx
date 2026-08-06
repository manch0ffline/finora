import { AuthForm } from "@/components/auth/auth-form";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Reset password",
  description: "Reset your Finora account password securely via email.",
  path: "/reset-password",
  noIndex: true,
});

export default function ResetPasswordPage() {
  return <AuthForm mode="reset" />;
}
