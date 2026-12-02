import { test, expect } from '@playwright/test';
import { localClock, dateAfter, preferredTimes, dateLabel } from '../src/utils/booking';

const now = new Date('2026-12-02T10:00:00Z');

test('configured hours respect closing time and split shifts with or without a duration', () => {
  const hours = [{ day: 3, start: '10:00', end: '12:00' }, { day: 3, start: '14:00', end: '15:30' }];
  expect(localClock('Europe/Madrid', now)).toEqual({ date: '2026-12-02', time: '11:00:00' });
  expect(preferredTimes('2026-12-02', 'Europe/Madrid', hours, 30, 60, 60, now)).toEqual(['14:00', '14:30']);
  expect(preferredTimes('2026-12-09', 'Europe/Madrid', hours, 30, 60, 60, now)).toEqual(['10:00', '10:30', '11:00', '14:00', '14:30']);
  expect(preferredTimes('2026-12-09', 'Europe/Madrid', hours, 30, undefined, 60, now))
    .toEqual(['10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00']);
  expect(dateAfter('2026-12-31', 1)).toBe('2027-01-01');
  expect(preferredTimes('2026-12-05', 'Europe/Madrid', hours, 30, 60, 60, now)).toEqual([]);
});

test('preselects, validates and reviews a Catalan preference without configured hours', async ({ page }) => {
  await page.clock.setFixedTime(now);
  await page.goto('/tractaments/neteja-facial/');
  await page.locator('main').getByRole('link', { name: 'Demana cita', exact: true }).click();
  const treatment = page.getByLabel('Tractament', { exact: true });
  const date = page.getByLabel('Data preferida');
  const time = page.getByLabel('Hora preferida');
  const name = page.getByLabel('Nom', { exact: true });
  const review = page.getByRole('button', { name: 'Revisa la sol·licitud' });
  await expect(treatment.locator('optgroup option')).toHaveCount(13);
  await expect(treatment).toHaveValue('cleanse');
  await expect(page.locator('#booking-service-meta')).toHaveText('Preu: 50 €');
  await expect(date).toHaveAttribute('min', '2026-12-02');

  await review.click();
  await expect(date).toBeFocused();
  await expect(date).toHaveAttribute('aria-invalid', 'true');
  await date.fill('2026-12-01');
  await expect(time).toBeDisabled();

  await date.fill('2026-12-02');
  await time.fill('10:45');
  await name.fill('  Joana & Núria  ');
  await review.click();
  await expect(time).toHaveAttribute('aria-invalid', 'true');

  await date.fill('2026-12-05');
  await expect(time).toHaveAttribute('type', 'time');
  await time.fill('16:17');
  await review.click();
  await expect(page.getByRole('heading', { name: 'La teva sol·licitud' })).toBeFocused();
  await expect(page.locator('[data-summary]')).not.toContainText('Durada');
  const whatsapp = new URL((await page.getByRole('link', { name: 'Obre WhatsApp' }).getAttribute('href'))!);
  expect(whatsapp.origin + whatsapp.pathname).toBe('https://wa.me/34670704229');
  expect(whatsapp.searchParams.get('text')).toBe([
    'Hola Aina!', '', "M'agradaria reservar una cita.", '', 'Nom: Joana & Núria',
    'Tractament: Neteja facial', 'Preu: 50\u00a0€', 'Data preferida: ' + dateLabel('2026-12-05', 'ca-ES'),
    'Hora preferida: 16:17', '', 'Tens disponibilitat?', '', 'Moltes gràcies!',
  ].join('\n'));
  await page.getByRole('button', { name: 'Edita les dades' }).click();
  await expect(treatment).toBeFocused();
  await expect(time).toHaveValue('16:17');
});

test('forms a Spanish WhatsApp URL without sending a message', async ({ page }) => {
  await page.clock.setFixedTime(now);
  await page.goto('/es/reserva/?tractament=polynucleotide-mesotherapy');
  await expect(page.getByLabel('Tratamiento', { exact: true })).toHaveValue('polynucleotide-mesotherapy');
  await page.getByLabel('Fecha preferida').fill('2026-12-03');
  await page.getByLabel('Hora preferida').fill('09:30');
  await page.getByLabel('Nombre', { exact: true }).fill('Joana & Núria');
  await page.getByRole('button', { name: 'Revisa la solicitud' }).click();
  const href = await page.getByRole('link', { name: 'Abre WhatsApp' }).getAttribute('href');
  expect(href).toContain('Joana%20%26%20N%C3%BAria');
  const whatsapp = new URL(href!);
  expect(whatsapp.origin + whatsapp.pathname).toBe('https://wa.me/34670704229');
  expect(whatsapp.searchParams.get('text')).toBe([
    '¡Hola, Aina!', '', 'Me gustaría reservar una cita.', '', 'Nombre: Joana & Núria',
    'Tratamiento: Mesoterapia facial con polinucleótidos (rostro y ojeras)', 'Precio: 125\u00a0€',
    'Fecha preferida: ' + dateLabel('2026-12-03', 'es-ES'), 'Hora preferida: 09:30',
    '', '¿Tienes disponibilidad?', '', '¡Muchas gracias!',
  ].join('\n'));
});
