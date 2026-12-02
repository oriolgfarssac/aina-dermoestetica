import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const pages = [
  ['home', '/'], ['treatments', '/tractaments/'], ['detail', '/tractaments/neteja-facial-profunda/'],
  ['text-detail', '/tractaments/mesoterapia-facial-polinucleotids/'],
  ['about', '/sobre-mi/'], ['booking', '/reserva/'], ['contact', '/contacte/'],
  ['privacy', '/privacitat/'], ['legal', '/avis-legal/'], ['404', '/unmatched-url/'],
  ['es-home', '/es/'], ['es-treatments', '/es/tratamientos/'], ['es-detail', '/es/tratamientos/limpieza-facial-profunda/'],
  ['es-text-detail', '/es/tratamientos/mesoterapia-facial-polinucleotidos/'],
  ['es-about', '/es/sobre-mi/'], ['es-booking', '/es/reserva/'], ['es-contact', '/es/contacto/'],
  ['es-privacy', '/es/privacidad/'], ['es-legal', '/es/aviso-legal/'], ['es-404', '/es/404/'],
];
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560, 844];

for (const width of widths) {
  test(`responsive layout at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: width === 844 ? 390 : width < 600 ? 844 : 960 });
    for (const [name, path] of pages) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `${path} at ${width}px`).toBe(false);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (process.env.QA_SCREENSHOTS === '1' && testInfo.project.name === 'chromium'
        && (width === 390 || width === 1440) && !name.startsWith('es-')) {
        await mkdir('qa/screenshots', { recursive: true });
        await page.locator('img').evaluateAll(async (images: HTMLImageElement[]) => {
          for (const image of images) image.loading = 'eager';
          await Promise.all(images.map((image) => image.decode()));
        });
        await page.screenshot({ path: `qa/screenshots/${name}-${width}.png`, fullPage: true, animations: 'disabled' });
      }
    }
  });
}
