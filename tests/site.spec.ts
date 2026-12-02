import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('desktop navigation and equivalent treatment translations', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Navegació principal' });
  await nav.getByRole('link', { name: 'Tractaments' }).click();
  await expect(page).toHaveURL('/tractaments/');
  const cards = page.locator('article[data-category]');
  await expect(cards).toHaveCount(3);
  await page.getByRole('button', { name: 'Massatge', exact: true }).click();
  await expect(cards.filter({ visible: true })).toHaveCount(1);
  await page.getByRole('button', { name: 'Tots' }).click();
  await expect(cards.filter({ visible: true })).toHaveCount(3);
  await page.getByRole('link', { name: 'Veure el tractament · Neteja facial' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Neteja facial');
  await page.getByRole('link', { name: 'Español' }).first().click();
  await expect(page).toHaveURL('/es/tratamientos/limpieza-facial/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Limpieza facial');
  await expect(page.locator('link[hreflang="ca"]')).toHaveAttribute('href', /\/tractaments\/neteja-facial\/$/);
  await page.getByText('¿Puedo hacer preguntas antes de elegir?').click();
  await expect(page.getByText('Sí. Puedes usar la página de contacto', { exact: false })).toBeVisible();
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

test('catalogue and links work without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/tractaments/');
  await expect(page.locator('article[data-category]')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Tots' })).toBeHidden();
  await page.getByRole('link', { name: 'Veure el tractament · Neteja facial' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Neteja facial');
  await page.close();
});

test('sitemap entries, internal links, metadata and language counterparts resolve', async ({ page, request, baseURL }) => {
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  const published = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  expect(published).toHaveLength(20);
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
    const hrefs = await page.locator('a[href], img[src]').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute(node.tagName === 'IMG' ? 'src' : 'href')!));
    for (const href of hrefs) {
      if (href.startsWith('#')) {
        expect(await page.locator(href).count()).toBe(1);
      } else {
        const url = new URL(href, baseURL);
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
