import { Suspense } from "react";
import { TranslatedPageHeader } from "@/components/shared/translated-page-header";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { TransactionList } from "@/components/transactions/transaction-list";
import { getTransactions } from "@/lib/actions/transactions";
import { getCategories } from "@/lib/actions/categories";
import { getProfile } from "@/lib/actions/dashboard";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Transactions",
  description: "Track and filter your Finora income and expense transactions.",
  path: "/transactions",
  noIndex: true,
});

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function TransactionsContent({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = {
    type: typeof searchParams.type === "string" ? searchParams.type : "all",
    category_id:
      typeof searchParams.category_id === "string"
        ? searchParams.category_id
        : "all",
    search: typeof searchParams.search === "string" ? searchParams.search : "",
    from: typeof searchParams.from === "string" ? searchParams.from : undefined,
    to: typeof searchParams.to === "string" ? searchParams.to : undefined,
    page: typeof searchParams.page === "string" ? Number(searchParams.page) : 1,
    pageSize: 20,
  };

  const [txResult, catResult, profileResult] = await Promise.all([
    getTransactions(filters),
    getCategories(),
    getProfile(),
  ]);

  const currency = profileResult.data?.currency ?? "USD";

  return (
    <TransactionList
      transactions={txResult.data?.items ?? []}
      categories={catResult.data ?? []}
      total={txResult.data?.total ?? 0}
      page={txResult.data?.page ?? 1}
      pageSize={txResult.data?.pageSize ?? 20}
      currency={currency}
    />
  );
}

export default async function TransactionsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <section aria-labelledby="page-title">
      <TranslatedPageHeader
        titleKey="transactions.title"
        descriptionKey="transactions.description"
      />
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <TransactionsContent searchParams={params} />
      </Suspense>
    </section>
  );
}
