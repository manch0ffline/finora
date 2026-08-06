import { Suspense } from "react";
import { TranslatedPageHeader } from "@/components/shared/translated-page-header";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { BudgetList } from "@/components/budgets/budget-list";
import { getBudgets } from "@/lib/actions/budgets";
import { getCategories } from "@/lib/actions/categories";
import { getProfile } from "@/lib/actions/dashboard";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Budgets",
  description: "Set monthly Finora budgets and track spending limits.",
  path: "/budgets",
  noIndex: true,
});

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function BudgetsContent({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const now = new Date();
  const month =
    typeof searchParams.month === "string"
      ? Number(searchParams.month)
      : now.getMonth() + 1;
  const year =
    typeof searchParams.year === "string"
      ? Number(searchParams.year)
      : now.getFullYear();

  const [budgetResult, catResult, profileResult] = await Promise.all([
    getBudgets(month, year),
    getCategories("expense"),
    getProfile(),
  ]);

  return (
    <BudgetList
      budgets={budgetResult.data ?? []}
      categories={catResult.data ?? []}
      month={month}
      year={year}
      currency={profileResult.data?.currency ?? "USD"}
    />
  );
}

export default async function BudgetsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <section aria-labelledby="page-title">
      <TranslatedPageHeader
        titleKey="budgets.title"
        descriptionKey="budgets.description"
      />
      <Suspense fallback={<TableSkeleton rows={4} />}>
        <BudgetsContent searchParams={params} />
      </Suspense>
    </section>
  );
}
