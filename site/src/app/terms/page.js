import Header from "@layout/header";
import Footer from "@layout/footer";
import { StoreLegalPage } from "@/components/vendora/layout/store-legal-page";
import { getServerLocale } from "@/lib/vendora/server-locale";

export default async function Terms() {
  const locale = await getServerLocale();
  return (
    <>
      <Header style_2={true} />
      <StoreLegalPage locale={locale} page="terms" />
      <Footer />
    </>
  );
}
