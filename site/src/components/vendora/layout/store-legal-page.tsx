import Link from "next/link";
import { withLocalePath } from "@/lib/locale-path";
import { readStoreSettings } from "@/lib/store-settings.server";
import { storePresentation } from "@/lib/store-settings";
import { legalCopy } from "@/lib/vendora/legal-copy";
import type { Locale } from "@/lib/vendora/types";
import { StoreContactDetails } from "./store-contact-details";

/** Renders public policies in the initial HTML with the same contact details as the storefront footer. */
export async function StoreLegalPage({ locale, page }: { locale: Locale; page: "terms" | "privacy" }) {
  const copy = legalCopy[locale];
  const profile = await readStoreSettings();
  return (
    <main className="vd-root vd-container py-12 text-start">
      <article className="mx-auto max-w-3xl space-y-8">
        <h1 className="text-3xl font-bold text-ink">{page === "terms" ? copy.termsTitle : copy.privacyTitle}</h1>
        {copy[page].map(section => (
          <section key={section.id} id={section.id} className="scroll-mt-36 space-y-3">
            <h2 className="text-xl font-bold text-ink">{section.title}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph} className="leading-8 text-vd-muted">{paragraph}</p>)}
          </section>
        ))}
        {page === "terms" && <a className="vd-focus inline-flex min-h-11 items-center rounded-sm font-semibold text-jade underline underline-offset-4" href="https://old.roshd.ir/Portals/0/KarAfarini/PDFs/rules/tejarat_electric.pdf#page=6">{copy.law}</a>}
        <section className="space-y-3 rounded-tile border border-vd-line p-6">
          <h2 className="text-xl font-bold text-ink">{copy.storeContact}</h2>
          <p className="font-semibold text-ink">{storePresentation(profile, locale).name}</p>
          <StoreContactDetails profile={profile} locale={locale} className="grid gap-4 leading-7 text-vd-muted sm:grid-cols-2" />
          <Link className="vd-focus inline-flex min-h-11 items-center rounded-sm font-semibold text-jade underline underline-offset-4" href={withLocalePath("/contact", locale)}>{copy.contact}</Link>
        </section>
      </article>
    </main>
  );
}
