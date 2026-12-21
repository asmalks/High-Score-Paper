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
      fallbackBodyHtml="<p>This independent educational portal lists Central, State and Union Territory recruitment notifications, each linked to its official notification, along with exam profiles, syllabuses and free preparation resources.</p>"
    />
  );
}
