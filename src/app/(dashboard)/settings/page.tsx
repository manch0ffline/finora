import { SettingsPanel } from "@/components/settings/settings-panel";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Settings",
  description: "Manage Finora appearance and language preferences.",
  path: "/settings",
  noIndex: true,
});

export default function SettingsPage() {
  return (
    <section aria-labelledby="page-title">
      <SettingsPanel />
    </section>
  );
}
