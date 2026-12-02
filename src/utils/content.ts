import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import { locales, launch, type Locale } from '../config/site';
import { whatsAppLink } from './booking';

type Page = CollectionEntry<'pages'>;
type Service = CollectionEntry<'services'>['data'];
export type PageType = Page['data']['type'];
export type PageData<T extends PageType> = Extract<Page['data'], { type: T }>;
export type Treatment = CollectionEntry<'treatments'> & { service: Service };
export type Navigation = CollectionEntry<'navigation'>['data'];
export type Business = CollectionEntry<'business'>['data'];

const [pages, translations, services, businessEntry, navigation] = await Promise.all([
  getCollection('pages'), getCollection('treatments'), getCollection('services'),
  getEntry('business', 'business'), getCollection('navigation'),
]);

if (!businessEntry) throw new Error('Missing business.md');
export const business = businessEntry.data;
export const bookingNumber = business.whatsapp ?? business.phone?.slice(1);
export const whatsappUrl = bookingNumber && whatsAppLink(bookingNumber);
// Validate time zone names rather than discovering an invalid zone in a visitor's browser.
new Intl.DateTimeFormat('ca', { timeZone: business.timezone });

const shared = new Map(services.map(({ id, data }) => [id, data]));
const treatments: Treatment[] = translations.map((entry) => {
  const match = shared.get(entry.data.treatment);
  if (!match) throw new Error(`Missing shared service for ${entry.id}`);
  return { ...entry, service: match };
});

export function getPage<T extends PageType>(locale: Locale, type: T) {
  const found = pages.filter(({ data }) => data.locale === locale && data.type === type);
  if (found.length !== 1) throw new Error(`Expected one ${type} page for ${locale}`);
  return found[0] as Page & { data: PageData<T> };
}

export function getNav(locale: Locale) {
  const entry = navigation.find(({ id }) => id === `navigation-${locale}`);
  if (!entry) throw new Error(`Missing navigation for ${locale}`);
  return entry.data;
}

export const standardPages = ['home', 'treatments', 'about', 'booking', 'contact', 'privacy', 'legal'] as const;
export type StandardPage = typeof standardPages[number];

export function pageUrl(locale: Locale, type: PageType) {
  return getRelativeLocaleUrl(locale, getPage(locale, type).data.slug ?? '');
}

export function servicesFor(locale: Locale) {
  return treatments.filter(({ data }) => data.locale === locale)
    .sort((a, b) => a.service.order - b.service.order || a.id.localeCompare(b.id));
}

export function groupedServices(items: Treatment[]) {
  const groups = new Map<string, { label: string; items: Treatment[] }>();
  for (const item of items) {
    const key = item.service.category;
    if (!groups.has(key)) groups.set(key, { label: item.data.category, items: [] });
    groups.get(key)!.items.push(item);
  }
  return [...groups].map(([key, group]) => ({ key, ...group }));
}

export function treatmentUrl(treatment: Treatment) {
  return `${pageUrl(treatment.data.locale, 'treatments')}${treatment.data.slug}/`;
}

export function bookingUrl(treatment: Treatment) {
  return `${pageUrl(treatment.data.locale, 'booking')}?tractament=${encodeURIComponent(treatment.data.treatment)}`;
}

export function treatmentAlternates(treatment: Treatment) {
  return Object.fromEntries(treatments.filter(({ data }) => data.treatment === treatment.data.treatment)
    .map((translation) => [translation.data.locale, treatmentUrl(translation)])) as Record<Locale, string>;
}

export function pageAlternates(type: PageType) {
  return { ca: pageUrl('ca', type), es: pageUrl('es', type) };
}

for (const locale of locales) {
  const routes = new Set<string>();
  const entries = servicesFor(locale);
  const categories = new Map<string, string>();
  getNav(locale);
  for (const id of shared.keys()) {
    if (entries.filter(({ data }) => data.treatment === id).length !== 1) {
      throw new Error(`Expected one ${locale} translation for ${id}`);
    }
  }
  for (const type of [...standardPages, '404'] as const) {
    const { data } = getPage(locale, type);
    if ((type === 'home') === Boolean(data.slug) || (type === '404' && data.slug !== '404')) {
      throw new Error(`Invalid slug for ${locale}/${type}`);
    }
    const route = pageUrl(locale, type);
    if (routes.has(route)) throw new Error(`Duplicate route ${route}`);
    routes.add(route);
  }
  for (const treatment of entries) {
    const route = treatmentUrl(treatment);
    if (routes.has(route)) throw new Error(`Duplicate route ${route}`);
    routes.add(route);
    const previous = categories.get(treatment.service.category);
    if (previous && previous !== treatment.data.category) throw new Error(`Inconsistent category label in ${treatment.id}`);
    categories.set(treatment.service.category, treatment.data.category);
  }
}

if (launch) {
  const missing = (['owner', 'taxId', 'email', 'phone', 'postalAddress'] as const)
    .filter((key) => !business[key]);
  const drafts = [
    ...pages.filter(({ data }) => data.type !== '404' && !data.verified).map(({ id }) => id),
    ...services.filter(({ data }) => !data.verified).map(({ id }) => id),
  ];
  if (!business.launchReady || missing.length || !bookingNumber || !services.length || drafts.length) {
    throw new Error(`Launch is blocked. Confirm business details (${missing.join(', ')}), set launchReady and verify content (${drafts.join(', ')}).`);
  }
}
