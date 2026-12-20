/* Checks public pages without JavaScript and auth links with hydration, using isolated store settings. */
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

const origin = 'http://127.0.0.1:3024';
const profile = { phone: '09157320887', email: 'hamedsan76@gmail.com', hoursFa: '08:00 الی 14:00', hoursEn: '08:00 to 14:00' };
const contactEmail = `main a[href="mailto:${profile.email}"]`;
const phoneLink = `a[href="tel:${profile.phone}"]`;

/** Serves controlled public settings and checks the links, localized HTML and shared contact values. */
async function main() {
  const api = http.createServer((request, response) => {
    response.setHeader('Content-Type', 'application/json');
    switch (request.url.split('?')[0]) {
      case '/api/store-settings': return response.end(JSON.stringify(profile));
      case '/api/catalog/seo': return response.end(JSON.stringify({ siteName: 'وندورا', siteUrl: origin, titleTemplate: '{title} | {siteName}', isIndexingEnabled: false }));
      case '/api/catalog/products/search': return response.end('{"products":[],"total":0,"page":1,"pageSize":10}');
      default: return response.end('[]');
    }
  });
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  const site = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', '3024'], {
    cwd: require('node:path').resolve(__dirname, '..'),
    env: { ...process.env, API_INTERNAL_BASE_URL: `http://127.0.0.1:${api.address().port}`, NEXT_PUBLIC_API_BASE_URL: '/api' },
    windowsHide: true,
    stdio: 'inherit',
  });
  let browser;
  try {
    for (let attempt = 0; attempt < 40; attempt++) {
      if (site.exitCode !== null) throw new Error(`Next exited with code ${site.exitCode}`);
      if (await fetch(origin + '/fa/terms', { signal: AbortSignal.timeout(1000) }).then(response => response.ok, () => false)) break;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL });
    const page = await browser.newPage({ javaScriptEnabled: false });
    const authPage = await browser.newPage({ viewport: { width: 390, height: 900 } });
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await authPage.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith('/api/')) return route.fulfill({ json: [] });
      return url.origin === origin ? route.continue() : route.abort();
    });
    page.setDefaultTimeout(10000);
    authPage.setDefaultTimeout(10000);
    for (const [locale, dir, heading] of [['fa', 'rtl', 'قوانین و مقررات خرید'], ['en', 'ltr', 'Terms of purchase']]) {
      const hours = locale === 'fa' ? profile.hoursFa : profile.hoursEn;
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${origin}/${locale}`, { waitUntil: 'domcontentloaded' });
        const footer = page.locator('footer');
        const terms = footer.locator(`a[href="/${locale}/terms"]`);
        const contact = footer.locator(`a[href="/${locale}/contact"]`).filter({ hasText: locale === 'fa' ? 'تماس با ما' : 'Contact us' });
        assert.ok(await terms.isVisible());
        assert.ok(await contact.isVisible());
        assert.equal(await footer.locator(phoneLink).innerText(), profile.phone);
        assert.ok(await footer.getByText(hours, { exact: true }).isVisible());
        await terms.click();
        assert.equal(new URL(page.url()).pathname, `/${locale}/terms`);
        assert.equal(await page.locator('html').getAttribute('dir'), dir);
        assert.equal(await page.locator('main h1').innerText(), heading);
        assert.ok((await page.title()).includes(heading));
        assert.match(await page.locator('#returns').innerText(), locale === 'fa' ? /۷ روز کاری/ : /seven working days/);
        assert.equal(await page.locator(contactEmail).getAttribute('dir'), 'ltr');
        assert.equal(await page.locator(`main ${phoneLink}`).getAttribute('dir'), 'ltr');
        assert.ok(await page.locator('main').getByText(hours, { exact: true }).isVisible());
        await page.locator(`main a[href="/${locale}/contact"]`).click();
        assert.equal(new URL(page.url()).pathname, `/${locale}/contact`);
        assert.equal(await page.locator(contactEmail).innerText(), profile.email);
        assert.equal(await page.locator(`main ${phoneLink}`).innerText(), profile.phone);
        assert.ok(await page.locator('main').getByText(hours, { exact: true }).isVisible());
      }
      for (const route of ['login', 'register']) {
        await authPage.goto(`${origin}/${locale}/${route}`, { waitUntil: 'domcontentloaded' });
        await authPage.locator(`.vd-auth-privacy a[href="/${locale}/terms"]`).waitFor();
        await authPage.locator(`.vd-auth-privacy a[href="/${locale}/policy"]`).click();
        await authPage.waitForURL(`${origin}/${locale}/policy`);
        await authPage.locator(contactEmail).waitFor();
        await authPage.locator('main').getByText(hours, { exact: true }).waitFor();
      }
    }
    console.log('Public terms, contact, privacy and authentication links passed in fa/en at 390px and 1440px.');
  } finally {
    await browser?.close();
    site.kill();
    api.closeAllConnections();
    api.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
