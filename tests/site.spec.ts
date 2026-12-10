import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const official = [
  ['neteja-facial', 'limpieza-facial', 50],
  ['neteja-facial-profunda', 'limpieza-facial-profunda', 80],
  ['microneedling', 'microneedling', 100],
  ['peelings-quimics', 'peelings-quimicos', 80],
  ['skinbooster', 'skinbooster', 150],
  ['mesoterapia-facial-vitamines', 'mesoterapia-facial-vitaminas', 60],
  ['mesoterapia-facial-polinucleotids', 'mesoterapia-facial-polinucleotidos', 125],
  ['inductor-col-lagen', 'inductor-colageno', 250],
  ['llavis', 'labios', 250],
  ['pomuls', 'pomulos', 250],
  ['mento', 'menton', 250],
  ['marcacio-mandibular', 'marcacion-mandibular', 250],
  ['solcs-nasogenians', 'surcos-nasogenianos-codigo-de-barras', 200],
] as const;
const offers = new Map(official.flatMap(([ca, es, price]) => {
  const expected = { price, ca: `/tractaments/${ca}/`, es: `/es/tratamientos/${es}/` };
  return [[expected.ca, expected], [expected.es, expected]] as const;
}));

test('desktop navigation and equivalent treatment translations', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Navegació principal' });
  await nav.getByRole('link', { name: 'Tractaments' }).click();
  await expect(page).toHaveURL('/tractaments/');
  const cards = page.locator('article[data-category]');
  await expect(cards).toHaveCount(13);
  await expect(page.locator('article[data-category="facial"]')).toHaveCount(8);
  await expect(page.locator('article[data-category="fillers"]')).toHaveCount(5);
  await page.getByRole('navigation', { name: 'Categories de tractaments' })
    .getByRole('link', { name: 'Reompliments amb àcid hialurònic' }).click();
  await expect(page).toHaveURL('/tractaments/#categoria-fillers');
  await expect(page.locator('#categoria-fillers')).toBeFocused();
  await page.getByRole('link', { name: 'Veure el tractament · Neteja facial', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Neteja facial');
  await page.getByRole('link', { name: 'Español' }).first().click();
  await expect(page).toHaveURL('/es/tratamientos/limpieza-facial/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Limpieza facial');
  await expect(page.locator('link[hreflang="ca"]')).toHaveAttribute('href', /\/tractaments\/neteja-facial\/$/);
  await expect(page.locator('.detail-meta')).toHaveText('50 €');
});

test('native mobile menu is keyboard operable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Salta al contingut' })).toBeFocused();
  await expect(page.locator('.mobile-panel')).toBeHidden();
  const menu = page.locator('summary').first();
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.mobile-panel')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('.mobile-panel').getByRole('link', { name: 'Tractaments' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/tractaments/');
});

test('homepage gallery follows buttons, keyboard and horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es/');
  const gallery = page.getByRole('region', { name: 'Galería' });
  const track = gallery.getByRole('group');
  const counter = gallery.getByRole('status');
  const previous = gallery.getByRole('button', { name: 'Foto anterior' });
  const next = gallery.getByRole('button', { name: 'Foto siguiente' });
  const total = await track.getByRole('img').count();
  expect(total).toBeGreaterThanOrEqual(3);

  await expect(counter).toHaveText(`Foto 1 de ${total}`);
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(counter).toHaveText(`Foto 2 de ${total}`);
  await track.press('ArrowRight');
  await expect(counter).toHaveText(`Foto 3 de ${total}`);
  await track.evaluate((element) => { element.scrollLeft = element.scrollWidth - element.clientWidth; });
  await expect(counter).toHaveText(`Foto ${total} de ${total}`);
  await expect(next).toBeDisabled();
  await track.evaluate((element) => { element.scrollLeft = element.clientWidth; });
  await expect(counter).toHaveText(`Foto 2 de ${total}`);
  await previous.click();
  await expect(counter).toHaveText(`Foto 1 de ${total}`);
});

test('homepage shows the portrait before the approach and consultation photo in both languages', async ({ page }) => {
  for (const [path, portrait, approach, about, consultation] of [
    ['/', /Retrat .*bata blanca/, 'Cuidar la pell, respectar la teva essència.', 'Hola, soc l’Aina.', /mascareta i guants blaus/],
    ['/es/', /Retrato .*bata blanca/, 'Cuidar la piel, respetar tu esencia.', 'Hola, soy Aina.', /mascarilla y guantes azules/],
  ] as const) {
    await page.goto(path);
    await expect(page.locator('.hero').getByRole('img')).toHaveAttribute('alt', portrait);
    await expect(page.locator('.about-band').getByRole('img')).toHaveAttribute('alt', consultation);
    const headings = await page.locator('main h1, main h2').allTextContents();
    expect(headings.slice(1, 3)).toEqual([approach, about]);
  }
});

test('catalogue and links work without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/tractaments/');
  await expect(page.locator('article[data-category]')).toHaveCount(13);
  await expect(page.getByRole('navigation', { name: 'Categories de tractaments' })).toBeVisible();
  await page.getByRole('link', { name: 'Veure el tractament · Neteja facial', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Neteja facial');
  await page.close();
});

test('sitemap entries, internal links, metadata and language counterparts resolve', async ({ page, request, baseURL }) => {
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  const published = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  expect(published).toHaveLength(40);
  expect(published.filter((path) => /^(?:\/tractaments|\/es\/tratamientos)\/[^/]+\/$/.test(path)).sort())
    .toEqual([...offers.keys()].sort());
  expect(published).not.toContain('/es/404/');
  const pages = [...published, '/es/404/', '/unmatched-url/'];
  const checks = new Set<string>();
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of pages) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(path === '/unmatched-url/' ? 404 : 200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    expect(await page.locator('html').getAttribute('lang')).toBe(path.startsWith('/es/') ? 'es' : 'ca');
    const title = await page.title();
    const description = await page.locator('meta[name=description]').getAttribute('content');
    expect(titles.has(title)).toBe(false);
    expect(descriptions.has(description!)).toBe(false);
    titles.add(title);
    descriptions.add(description!);
    if (published.includes(path)) {
      expect(new URL((await page.locator('link[rel=canonical]').getAttribute('href'))!).pathname).toBe(path);
      for (const locale of ['ca', 'es', 'x-default']) {
        const alt = (await page.locator(`link[hreflang="${locale}"]`).getAttribute('href'))!;
        expect(published).toContain(new URL(alt).pathname);
      }
    }
    const offer = offers.get(path);
    if (offer) {
      const { '@graph': graph } = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
      const service = graph.find((entry: { '@type': string }) => entry['@type'] === 'Service');
      expect(service.offers).toMatchObject({ price: offer.price, priceCurrency: 'EUR' });
      expect(service.offers).not.toHaveProperty('availability');
      await expect(page.locator('.detail-meta')).toContainText(String(offer.price));
      for (const locale of ['ca', 'es'] as const) {
        expect(new URL((await page.locator(`link[hreflang="${locale}"]`).getAttribute('href'))!).pathname).toBe(offer[locale]);
        await expect(page.locator(`footer a[hreflang="${locale}"]`)).toHaveAttribute('href', offer[locale]);
      }
    }
    const hrefs = await page.locator('a[href], img[src]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute(node.tagName === 'IMG' ? 'src' : 'href')!));
    for (const href of hrefs) {
      if (href.startsWith('#')) {
        expect(await page.locator(href).count()).toBe(1);
      } else {
        const url = new URL(href, baseURL);
        if (url.hostname === 'wa.me') expect(url.pathname).toBe('/34670704229');
        if (url.origin === baseURL) checks.add(url.pathname + url.search);
      }
    }
  }
  for (const path of checks) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
});

for (const path of ['/', '/tractaments/', '/tractaments/neteja-facial/', '/sobre-mi/', '/reserva/', '/contacte/', '/privacitat/', '/avis-legal/', '/es/404/']) {
  test(`WCAG automated scan of ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  });
}
