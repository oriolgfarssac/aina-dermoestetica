export const locales = ['ca', 'es'] as const;
export type Locale = typeof locales[number];
export const defaultLocale: Locale = 'ca';
export const languageNames = { ca: 'Català', es: 'Español' };
export const regionalLocales = { ca: 'ca-ES', es: 'es-ES' };
export const launch = import.meta.env.MODE === 'launch';

export const labels = (locale: Locale) => ({
  money: (price: number) => new Intl.NumberFormat(regionalLocales[locale], {
    style: 'currency', currency: 'EUR', maximumFractionDigits: Number.isInteger(price) ? 0 : 2,
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price),
  weekday: (day: number) => new Intl.DateTimeFormat(regionalLocales[locale], {
    weekday: 'long', timeZone: 'UTC',
  }).format(new Date(Date.UTC(2026, 0, 4 + day))),
});
