import Footer from "@layout/footer";
import Header from "@layout/header";
import { StoreLegalPage } from "@/components/vendora/layout/store-legal-page";
import { getServerLocale } from "@/lib/vendora/server-locale";

export default async function Policy() {
  const locale = await getServerLocale();
  return (
    <>
      <Header style_2={true} />
      <StoreLegalPage locale={locale} page="privacy" />
      <Footer />
    </>
  );
}
