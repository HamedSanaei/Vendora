import type { StoreProfile } from "@/lib/store-settings";
import type { Locale } from "@/lib/vendora/types";

/** Renders the same published business contact details in the footer, contact and legal pages. */
export function StoreContactDetails({ profile, locale, className }: { profile: StoreProfile; locale: Locale; className?: string }) {
  const fa = locale === "fa";
  const { phone, email, postalCode } = profile;
  const addressLocale = fa || !profile.addressEn ? "fa" : "en";
  const address = addressLocale === "fa" ? profile.addressFa : profile.addressEn;
  const hours = fa ? profile.hoursFa : profile.hoursEn;
  if (!phone && !email && !address && !postalCode && !hours) return null;

  return (
    <dl className={className}>
      {phone && <div><dt className="font-semibold text-ink">{fa ? "تلفن پشتیبانی" : "Support phone"}</dt><dd><a className="vd-focus inline-block rounded-sm underline underline-offset-4 hover:text-jade" dir="ltr" href={`tel:${phone.replace(/[^+0-9]/g, "")}`}>{phone}</a></dd></div>}
      {email && <div><dt className="font-semibold text-ink">{fa ? "ایمیل" : "Email"}</dt><dd><a className="vd-focus inline-block break-all rounded-sm underline underline-offset-4 hover:text-jade" dir="ltr" href={`mailto:${email}`}>{email}</a></dd></div>}
      {address && <div><dt className="font-semibold text-ink">{fa ? "نشانی" : "Address"}</dt><dd className="whitespace-pre-line break-words" lang={addressLocale} dir={addressLocale === "fa" ? "rtl" : "ltr"}>{address}</dd></div>}
      {postalCode && <div><dt className="font-semibold text-ink">{fa ? "کد پستی" : "Postal code"}</dt><dd><bdi dir="ltr">{postalCode}</bdi></dd></div>}
      {hours && <div><dt className="font-semibold text-ink">{fa ? "ساعات پاسخ‌گویی" : "Support hours"}</dt><dd>{hours}</dd></div>}
    </dl>
  );
}
