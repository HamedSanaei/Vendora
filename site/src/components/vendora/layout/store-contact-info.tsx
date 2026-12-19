'use client';

import type { Locale } from '@/lib/vendora/types';
import { storePresentation, useStoreSettings } from './store-settings-provider';
import { StoreContactDetails } from './store-contact-details';

/** Displays the store's publication settings without falling back to sample contact details. */
export function StoreContactInfo({ locale }: { locale: Locale }) {
  const profile = useStoreSettings();
  const brand = storePresentation(profile, locale);
  const fa = locale === 'fa';
  return <main className="vd-root vd-container py-12 text-start" dir={fa ? 'rtl' : 'ltr'}>
    <h1 className="text-3xl font-bold text-ink">{fa ? 'تماس با ما' : 'Contact us'}</h1>
    <p className="mt-4 text-lg font-semibold text-jade">{brand.name}</p>
    {brand.intro && <p className="mt-4 max-w-2xl whitespace-pre-line leading-8 text-vd-muted">{brand.intro}</p>}
    <div className="mt-8 space-y-6 rounded-tile border border-vd-line p-6">
      <StoreContactDetails profile={profile} locale={locale} className="grid gap-6 leading-8 md:grid-cols-2" />
      {!profile.phone && !profile.email && <p>{fa ? 'اطلاعات تماس فعلاً در دسترس نیست.' : 'Contact information is temporarily unavailable.'}</p>}
      {profile.socialProfiles && <section><h2 className="font-bold">{fa ? 'شبکه‌های اجتماعی' : 'Social profiles'}</h2><nav className="mt-3 flex flex-wrap gap-4">{profile.socialProfiles.split('\n').filter(Boolean).map(url => <a className="vd-focus break-all text-jade" key={url} href={url} dir="ltr" target="_blank" rel="noopener noreferrer">{url}</a>)}</nav></section>}
    </div>
  </main>;
}
