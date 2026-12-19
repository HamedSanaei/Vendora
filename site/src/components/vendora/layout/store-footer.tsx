"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useBrandCopy, useStoreSettings, storePresentation } from './store-settings-provider';
import { resolveApiImageUrl } from '@/lib/http';
import type { Locale } from "@/lib/vendora/types";
import { getLocaleFromPathname, withLocalePath } from "@/lib/locale-path";
import { BagArtwork } from "@/components/vendora/product/bag-artwork";
import { legalCopy } from "@/lib/vendora/legal-copy";
import { StoreContactDetails } from "./store-contact-details";

const officialEnamadHref = "https://trustseal.enamad.ir/?id=8506458&Code=qJ9ggHzmYAAUK8yioOtT0K1QaKKuOf7s";
const officialEnamadImageUrl = "https://trustseal.enamad.ir/logo.aspx?id=8506458&Code=qJ9ggHzmYAAUK8yioOtT0K1QaKKuOf7s";
// Exact, unchanged seal markup provided by eNamad for vendorashop.ir.
const officialEnamadHtml = `<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=8506458&Code=qJ9ggHzmYAAUK8yioOtT0K1QaKKuOf7s'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=8506458&Code=qJ9ggHzmYAAUK8yioOtT0K1QaKKuOf7s' alt='' style='cursor:pointer' code='qJ9ggHzmYAAUK8yioOtT0K1QaKKuOf7s'></a>`;
const tabaPayTrustUrl = "https://tabapay.ir/payments/trust/vendorashop.ir";
const tabaPaySealImageUrl = "https://tabapay.ir/assets/images/payment_logo/Namad.png";

/**
 * Storefront footer (Penpot "Layout / Footer"): soft background, brand block
 * with tagline, three link columns and the copyright / trust bar.
 * Client component so it can be rendered from any page composition.
 */
export function StoreFooter() {
  const pathname = usePathname();
  const locale: Locale = getLocaleFromPathname(pathname);
  const t = useBrandCopy(locale);
  const profile = useStoreSettings();
  const brand = storePresentation(profile, locale);
  const legal = legalCopy[locale];
  const showEnamad = Boolean(profile.enamadEnabled && profile.enamad);
  const expanded = Boolean(profile.logoUrl || profile.nameFa || profile.nameEn || profile.taglineFa || profile.taglineEn || profile.introFa || profile.introEn || profile.phone || profile.email || profile.addressFa || profile.addressEn || profile.postalCode || brand.hours || profile.socialProfiles || profile.enamadEnabled || profile.copyrightFa || profile.copyrightEn);
  return (
    <footer className="mt-[40px] min-h-[120px] bg-surface-soft md:mt-[50px] lg:mt-[72px]">
      <div className="vd-container py-[16px] md:py-14">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] md:gap-5 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_max-content] lg:gap-10">
          <div className="min-w-0">
            {profile.logoUrl ? <Image unoptimized width={180} height={48} src={resolveApiImageUrl(profile.logoUrl)} alt={brand.name} className="mx-auto h-12 max-w-[180px] object-contain md:mx-0" /> : <p className="break-words text-center text-[22px] font-extrabold tracking-tight text-ink md:text-start md:text-3xl">{brand.wordmark}</p>}
            <p className={`${expanded ? '' : 'hidden md:block'} mt-2 text-sm font-medium text-vd-muted`}>{brand.intro || t.footer.tagline}</p>
            {expanded && <div className="mt-4 space-y-2 text-sm leading-7 text-vd-muted">
              <StoreContactDetails profile={profile} locale={locale} className="space-y-2" />
              {profile.socialProfiles && <nav aria-label={locale === 'fa' ? 'شبکه‌های اجتماعی' : 'Social profiles'} className="flex flex-wrap gap-3">{profile.socialProfiles.split('\n').filter(Boolean).map(url => <a className="vd-focus break-all text-jade" key={url} href={url} target="_blank" rel="noopener noreferrer" dir="ltr">{socialLabel(url)}</a>)}</nav>}
            </div>}
            <div className="mt-6 hidden gap-2 md:flex" aria-hidden>
              {(["jade", "clay", "steel"] as const).map((color) => (
                <span key={color} className="flex h-12 w-12 items-center justify-center rounded-control bg-white">
                  <BagArtwork color={color} className="h-9 w-auto" />
                </span>
              ))}
            </div>
          </div>
          {t.footer.columns.map((column, columnIndex) => (
            <nav key={column.title} aria-label={column.title} className="hidden md:block">
              <p className="text-[0.9375rem] font-bold text-ink">{column.title}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((label, linkIndex) => (
                  <li key={label}>
                    <Link
                      href={footerLinkHref(columnIndex, linkIndex, locale)}
                      className="vd-focus rounded-sm text-[0.8125rem] text-vd-muted hover:text-jade"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="flex flex-wrap items-start justify-center gap-3 md:col-span-full md:justify-end lg:col-span-1" role="group" aria-label={locale === 'fa' ? 'نشان‌های اعتماد فروشگاه' : 'Store trust seals'}>
            {showEnamad && profile.enamad && (
              <EnamadSeal key={`${profile.enamad.href}|${profile.enamad.imageUrl}`} badge={profile.enamad} locale={locale} />
            )}
            <TabaPaySeal locale={locale} />
          </div>
        </div>
        <nav aria-label={legal.linksLabel} className="mt-3 flex flex-wrap justify-center gap-x-5 md:justify-start">
          {([['/contact', legal.contact], ['/terms', legal.termsTitle], ['/policy', legal.privacyTitle]] as const).map(([path, label]) => (
            <Link key={path} href={withLocalePath(path, locale)} className="vd-focus inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-jade underline underline-offset-4">{label}</Link>
          ))}
        </nav>
        <hr className="mt-[4px] border-vd-line md:mt-10" />
        <div className="mt-[4px] flex flex-col items-center justify-between gap-2 md:mt-5 md:flex-row">
          <p className="vd-text-caption text-vd-muted">{t.footer.copyright}</p>
          <p className="vd-text-caption hidden font-semibold text-jade md:block">{t.footer.trust}</p>
        </div>
      </div>
    </footer>
  );
}

/** Displays the issuer's seal and verification link without loading its document.write script into the storefront. */
function TabaPaySeal({ locale }: { locale: Locale }) {
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const label = locale === 'fa' ? 'بررسی اعتبار درگاه تاباپی' : 'Verify with TabaPay';

  return (
    <a className="vd-focus flex h-[136px] w-[125px] items-center justify-center rounded-control text-center text-sm font-bold text-jade" href={tabaPayTrustUrl} target="_blank" rel="noopener noreferrer" aria-label={label}>
      {imageUnavailable ? <span className="underline underline-offset-4">{label}</span> : (
        <Image unoptimized src={tabaPaySealImageUrl} alt="" width={125} height={136} className="h-full w-full object-contain" onError={() => setImageUnavailable(true)} />
      )}
    </a>
  );
}

/** Keeps the official remote seal intact while reserving space and preserving issuer verification when its image cannot load. */
function EnamadSeal({ badge, locale }: { badge: { href: string; imageUrl: string }; locale: Locale }) {
  const imageRoot = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<'loading' | 'slow' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const fa = locale === 'fa';
  useEffect(() => {
    const image = imageRoot.current?.querySelector('img');
    if (!image) return;
    /** Handles both cached SSR images and later load/error events without treating image availability as proof of certification. */
    const settled = () => setPhase(image.complete && image.naturalWidth > 0 ? 'ready' : 'error');
    image.addEventListener('load', settled); image.addEventListener('error', settled);
    const cached = image.complete ? window.setTimeout(settled, 0) : undefined;
    const slow = window.setTimeout(() => {
      if (image.complete) settled(); else setPhase('slow');
    }, 8000);
    return () => { image.removeEventListener('load', settled); image.removeEventListener('error', settled); window.clearTimeout(cached); window.clearTimeout(slow); };
  }, [attempt]);

  return <div className="relative min-h-[136px] w-[125px]" data-enamad-state={phase}>
    <span ref={imageRoot} key={attempt} inert={phase !== 'ready'} className={phase === 'ready' ? 'block' : 'pointer-events-none block opacity-0'}>
      {badge.href === officialEnamadHref && badge.imageUrl === officialEnamadImageUrl
        ? <span dangerouslySetInnerHTML={{ __html: officialEnamadHtml }} />
        : <a className="vd-focus inline-block" href={badge.href} target="_blank" rel="noopener" referrerPolicy="origin"><Image unoptimized src={badge.imageUrl} referrerPolicy="origin" alt={fa ? 'نماد اعتماد الکترونیکی؛ مشاهده اعتبار' : 'eNamad: verify trust seal'} width={100} height={100} className="h-[100px] w-[100px] object-contain" /></a>}
    </span>
    {phase !== 'ready' && <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-control border border-vd-line bg-white p-2 text-center">
      <p className="text-xs font-bold text-ink">{fa ? 'نماد اعتماد الکترونیکی' : 'eNamad trust seal'}</p>
      <a className="vd-focus flex min-h-11 items-center justify-center rounded-sm text-sm font-bold text-jade underline underline-offset-4" href={badge.href} target="_blank" rel="noopener" referrerPolicy="origin">{fa ? 'مشاهده اعتبار' : 'Verify with issuer'}</a>
      {phase === 'loading' ? <p className="text-xs text-vd-muted" role="status">{fa ? 'در حال دریافت تصویر…' : 'Loading image…'}</p>
        : <button type="button" className="vd-focus min-h-11 rounded-sm text-xs text-vd-muted underline" onClick={() => { setPhase('loading'); setAttempt(value => value + 1); }}>{fa ? 'دریافت دوباره تصویر' : 'Retry image'}</button>}
    </div>}
  </div>;
}

/** Uses a readable host name for social links without requiring a fixed list of providers. */
function socialLabel(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

/** Maps the designed footer labels onto real storefront routes. */
function footerLinkHref(column: number, index: number, locale: Locale): string {
  if (column === 0) return withLocalePath("/shop", locale);
  if (column === 1) {
    if (index === 0) return withLocalePath("/account/orders", locale);
    if (index === 2) return withLocalePath("/account/returns", locale);
    return withLocalePath("/faq", locale);
  }
  if (index === 0) return withLocalePath("/about", locale);
  if (index === 2) return withLocalePath("/contact", locale);
  return withLocalePath("/contact", locale);
}
