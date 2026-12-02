import { test, expect } from '@playwright/test';
import { localClock, dateAfter, preferredTimes, dateLabel } from '../src/utils/booking';

const now = new Date('2026-12-02T10:00:00Z');

test('preferred times respect time zone, closing time and split shifts', () => {
  const hours = [{ day: 3, start: '10:00', end: '12:00' }, { day: 3, start: '14:00', end: '15:30' }];
  expect(localClock('Europe/Madrid', now)).toEqual({ date: '2026-12-02', time: '11:00:00' });
  expect(preferredTimes('2026-12-02', 'Europe/Madrid', hours, 30, 60, 60, now)).toEqual(['14:00', '14:30']);
  expect(preferredTimes('2026-12-09', 'Europe/Madrid', hours, 30, 60, 60, now)).toEqual(['10:00', '10:30', '11:00', '14:00', '14:30']);
  expect(dateAfter('2026-12-31', 1)).toBe('2027-01-01');
  expect(preferredTimes('2026-12-05', 'Europe/Madrid', hours, 30, 60, 60, now)).toEqual([]);
});

test('preselects, validates and reviews without a live recipient', async ({ page }) => {
  await page.clock.setFixedTime(now);
  await page.goto('/tractaments/neteja-facial/');
  await page.locator('main').getByRole('link', { name: 'Demana cita', exact: true }).click();
  const treatment = page.getByLabel('Tractament', { exact: true });
  const date = page.getByLabel('Dia preferit');
  const time = page.getByLabel('Hora preferida');
  const name = page.getByLabel('Nom', { exact: true });
  const review = page.getByRole('button', { name: 'Revisa la sol·licitud' });
  await expect(treatment).toHaveValue('cleanse');
  await expect(page.locator('#booking-service-meta')).toContainText('52');
  await expect(page.locator('#booking-service-meta')).toContainText('60 min');
  await expect(date).toHaveAttribute('min', '2026-12-02');
  await review.click();
  await expect(date).toBeFocused();
  await expect(date).toHaveAttribute('aria-invalid', 'true');
  await date.fill('2026-12-01');
  await expect(time).toBeDisabled();
  await date.fill('2026-12-05');
  await expect(page.getByText('No hi ha hores per a aquest dia.')).toBeVisible();
  await date.fill('2026-12-03');
  await expect(time).toBeEnabled();
  await time.selectOption('16:30');
  await name.fill('  Joana & Núria  ');
  await review.click();
  await expect(page.getByRole('heading', { name: 'La teva sol·licitud' })).toBeFocused();
  await expect(page.locator('[data-summary]')).toContainText('Joana & Núria');
  await expect(page.getByRole('link', { name: 'Obre WhatsApp' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Edita les dades' }).click();
  await expect(treatment).toBeFocused();
  await expect(time).toHaveValue('16:30');
});

test('forms a Spanish WhatsApp URL without sending a message', async ({ page }) => {
  await page.clock.setFixedTime(now);
  // A reserved fictional number exists only in this intercepted document.
  const fixture = '12025550123';
  await page.route('**/es/reserva/**', async (route) => {
    const response = await route.fetch();
    const html = (await response.text())
      .replace(/data-config="([^"]+)"/, (_match, config: string) => `data-config="{&quot;number&quot;:&quot;${fixture}&quot;,${config.slice(1)}"`)
      .replace('<button type="button" class="button button-outline" data-amend', '<a data-send>Abre WhatsApp</a><button type="button" class="button button-outline" data-amend');
    await route.fulfill({ response, body: html });
  });
  await page.goto('/es/reserva/?tractament=hydrate');
  await page.getByLabel('Día preferido').fill('2026-12-03');
  await page.getByLabel('Hora preferida').selectOption('09:30');
  await page.getByLabel('Nombre', { exact: true }).fill('Joana & Núria');
  await page.getByRole('button', { name: 'Revisa la solicitud' }).click();
  const href = await page.getByRole('link', { name: 'Abre WhatsApp' }).getAttribute('href');
  expect(href).toContain('Joana%20%26%20N%C3%BAria');
  const whatsapp = new URL(href!);
  expect(whatsapp.origin + whatsapp.pathname).toBe('https://wa.me/' + fixture);
  expect(whatsapp.searchParams.get('text')).toBe([
    '¡Hola, Aina!', '', 'Me gustaría pedir una cita.', '', 'Nombre: Joana & Núria', 'Tratamiento: Hidratación facial',
    'Día preferido: ' + dateLabel('2026-12-03', 'es-ES'), 'Hora preferida: 09:30',
    'Precio: 58\u00a0€', 'Duración: 60 min', '', '¿Tienes disponibilidad? ¡Gracias!',
  ].join('\n'));
});
