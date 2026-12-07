import { CmsPolicyPage, generateCmsPolicyMetadata } from "@/components/public/CmsPolicyPage";

export const revalidate = 3600;

export async function generateMetadata() {
  return generateCmsPolicyMetadata("terms-and-conditions", "Terms & Conditions", "Terms governing the use of this educational platform.");
}

export default async function TermsPage() {
  return (
    <CmsPolicyPage
      slug="terms-and-conditions"
      fallbackTitle="Terms & Conditions"
      fallbackBodyHtml="<p>All educational guides and recruitment summaries are provided for aspirant reference. Applicants must verify official portals before submitting applications.</p>"
    />
  );
}
