import { LandingPage } from "@/components/landing/landing-page";
import { JsonLd } from "@/components/shared/json-ld";
import {
  createPageMetadata,
  getOrganizationJsonLd,
  getWebsiteJsonLd,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Finora — Personal Finance Dashboard",
  description:
    "Track income, expenses, and budgets with Finora — a secure, modern personal finance dashboard with charts, categories, and multi-language support.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={getWebsiteJsonLd()} />
      <JsonLd data={getOrganizationJsonLd()} />
      <LandingPage />
    </>
  );
}
