import { staticPageMetadata } from "@/lib/catalog.server";
import Footer from "@layout/footer";
import Header from "@layout/header";
import { StoreContactInfo } from "@/components/vendora/layout/store-contact-info";
import { getServerLocale } from "@/lib/vendora/server-locale";

/** Shared site title and launch policy for this public page. */
export async function generateMetadata() { return staticPageMetadata("تماس با ما","Contact","/contact"); }

export default async function Contact() {
  const locale = await getServerLocale();
  return (
    <>
      <Header style_2={true} />
      <StoreContactInfo locale={locale} />
      <Footer />
    </>
  );
}
