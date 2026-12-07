import { CmsPolicyPage, generateCmsPolicyMetadata } from "@/components/public/CmsPolicyPage";

export const revalidate = 3600;

export async function generateMetadata() {
  return generateCmsPolicyMetadata("correction-policy", "Correction Policy", "How corrections and official corrigendums are tracked.");
}

export default async function CorrectionPolicyPage() {
  return (
    <CmsPolicyPage
      slug="correction-policy"
      fallbackTitle="Correction Policy"
      fallbackBodyHtml="<p>Material updates, deadline extensions, and corrections are logged transparently in each notification's public update history.</p>"
    />
  );
}
