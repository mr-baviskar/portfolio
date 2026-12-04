import { SectionPage } from "@/components/layout/SectionPage";
import { Services } from "@/components/sections/Services";

export function ServicesPage() {
  return (
    <SectionPage
      title="Services | Yash Baviskar"
      description="What Yash Baviskar works on — AWS cloud operations, DevOps automation, Linux administration and monitoring & observability."
      path="/services"
      crumbs={[{ label: "home", href: "/" }, { label: "services" }]}
    >
      <Services />
    </SectionPage>
  );
}
