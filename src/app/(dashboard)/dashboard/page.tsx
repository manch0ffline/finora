import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getDashboardStats, getProfile } from "@/lib/actions/dashboard";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Dashboard",
  description: "Your Finora financial overview — balance, budgets, and trends.",
  path: "/dashboard",
  noIndex: true,
});

export default async function DashboardPage() {
  const [statsResult, profileResult] = await Promise.all([
    getDashboardStats(),
    getProfile(),
  ]);

  const currency = profileResult.data?.currency ?? "USD";
  const firstName = profileResult.data?.full_name?.split(" ")[0] ?? null;

  return (
    <DashboardView
      stats={statsResult.data ?? null}
      error={statsResult.error}
      currency={currency}
      firstName={firstName}
    />
  );
}
