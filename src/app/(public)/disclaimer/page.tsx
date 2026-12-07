import { CmsPolicyPage, generateCmsPolicyMetadata } from "@/components/public/CmsPolicyPage";

export const revalidate = 3600;

export async function generateMetadata() {
  return generateCmsPolicyMetadata("disclaimer", "Disclaimer", "Important notice regarding official government recruitment sources.");
}

export default async function DisclaimerPage() {
  return (
    <CmsPolicyPage
      slug="disclaimer"
      fallbackTitle="Disclaimer"
      fallbackBodyHtml="<p>We are an independent educational information platform and are not affiliated with any government ministry, UPSC, SSC, RRB, or State PSC.</p>"
    />
  );
}
