import { CmsPolicyPage, generateCmsPolicyMetadata } from "@/components/public/CmsPolicyPage";

export const revalidate = 3600;

export async function generateMetadata() {
  return generateCmsPolicyMetadata("privacy-policy", "Privacy Policy", "How visitor data and enquiry consent are handled.");
}

export default async function PrivacyPolicyPage() {
  return (
    <CmsPolicyPage
      slug="privacy-policy"
      fallbackTitle="Privacy Policy"
      fallbackBodyHtml="<p>Public browsing requires no registration. Information submitted via enquiry forms is stored securely with explicit consent solely for academic guidance.</p>"
    />
  );
}
