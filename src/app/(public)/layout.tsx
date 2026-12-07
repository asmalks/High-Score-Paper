import { getSiteSettings, getNavigationItems } from "@/lib/data/public-queries";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { MobileBottomNav } from "@/components/public/MobileBottomNav";
import { AnalyticsConsentBanner } from "@/components/public/AnalyticsConsentBanner";
import { publicEnv } from "@/lib/env";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, navItems] = await Promise.all([
    getSiteSettings(),
    getNavigationItems(),
  ]);

  const ga4Id = settings.ga4_measurement_id || publicEnv.ga4MeasurementId || null;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} navItems={navItems} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} navItems={navItems} />
      <MobileBottomNav />
      <AnalyticsConsentBanner ga4Id={ga4Id} />
    </div>
  );
}
