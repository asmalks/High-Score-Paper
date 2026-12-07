import { CmsPolicyPage, generateCmsPolicyMetadata } from "@/components/public/CmsPolicyPage";

export const revalidate = 3600;

export async function generateMetadata() {
  return generateCmsPolicyMetadata("editorial-policy", "Editorial Policy", "How our editorial team verifies government notifications.");
}

export default async function EditorialPolicyPage() {
  return (
    <CmsPolicyPage
      slug="editorial-policy"
      fallbackTitle="Editorial & Fact-Checking Policy"
      fallbackBodyHtml="<p>Every notification is checked against official government portals and PDFs. Unannounced dates or figures are never invented.</p>"
    />
  );
}
