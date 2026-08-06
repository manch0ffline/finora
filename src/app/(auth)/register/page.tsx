import { AuthForm } from "@/components/auth/auth-form";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Create account",
  description:
    "Create a free Finora account and start tracking income, expenses, and budgets.",
  path: "/register",
});

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
