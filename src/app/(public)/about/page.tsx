import { CmsPolicyPage, generateCmsPolicyMetadata } from "@/components/public/CmsPolicyPage";

export const revalidate = 3600;

export async function generateMetadata() {
  return generateCmsPolicyMetadata("about", "About Us", "Independent government exam knowledge base and preparation portal.");
}

export default async function AboutPage() {
  return (
    <CmsPolicyPage
      slug="about"
      fallbackTitle="About Us"
      fallbackBodyHtml="<p>This independent educational portal provides verified Central, State, and Union Territory recruitment notifications, permanent examination profiles, structured syllabuses, and free preparation resources.</p>"
    />
  );
}
