import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { Skeleton } from "@/components/ui/skeleton";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Sign in",
  description: "Sign in to Finora to manage your personal finances securely.",
  path: "/login",
  noIndex: true,
});

function LoginFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading sign in form">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-64 w-full rounded-3xl" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
