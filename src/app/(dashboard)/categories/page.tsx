import { TranslatedPageHeader } from "@/components/shared/translated-page-header";
import { CategoryList } from "@/components/categories/category-list";
import { getCategories } from "@/lib/actions/categories";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Categories",
  description: "Organize Finora spending and income with custom categories.",
  path: "/categories",
  noIndex: true,
});

export default async function CategoriesPage() {
  const result = await getCategories();

  return (
    <section aria-labelledby="page-title">
      <TranslatedPageHeader
        titleKey="categories.title"
        descriptionKey="categories.description"
      />
      <CategoryList categories={result.data ?? []} />
    </section>
  );
}
