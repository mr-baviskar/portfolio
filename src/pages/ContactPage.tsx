import { SectionPage } from "@/components/layout/SectionPage";
import { Contact } from "@/components/sections/Contact";

export function ContactPage() {
  return (
    <SectionPage
      title="Contact | Yash Baviskar"
      description="Get in touch with Yash Baviskar — open to cloud and DevOps roles, projects and questions."
      path="/contact"
      crumbs={[{ label: "home", href: "/" }, { label: "contact" }]}
    >
      <Contact />
    </SectionPage>
  );
}
