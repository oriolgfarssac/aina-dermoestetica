import type { Locale } from '../config/site';
import { business, pageUrl, treatmentUrl, type Treatment } from './content';

export type Crumb = { label: string; href: string };

export function structuredData(origin: URL, locale: Locale, crumbs: Crumb[], treatment?: Treatment) {
  const url = (path: string) => new URL(path, origin).href;
  const id = (fragment: string) => url('/#' + fragment);
  const reference = (fragment: string) => ({ '@id': id(fragment) });
  const graph: object[] = [];
  if (business.postalAddress) {
    const { postalAddress: address, geo, hours } = business;
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    graph.push({
      '@type': ['LocalBusiness', 'Organization'],
      '@id': id('business'), name: business.name, url: url('/'), telephone: business.phone,
      email: business.email, areaServed: business.areaServed,
      sameAs: [business.instagram, business.googleBusiness].filter(Boolean),
      address: address && { '@type': 'PostalAddress', streetAddress: address.street,
        addressLocality: address.locality, addressRegion: address.region,
        postalCode: address.postalCode, addressCountry: address.country },
      geo: geo && { '@type': 'GeoCoordinates', ...geo },
      openingHoursSpecification: hours.length ? hours.map(({ day, start, end }) => ({
        '@type': 'OpeningHoursSpecification', dayOfWeek: 'https://schema.org/' + days[day - 1], opens: start, closes: end,
      })) : undefined,
    });
    if (business.owner) graph.push({
      '@type': 'Person', '@id': id('aina'), name: business.owner, url: url(pageUrl(locale, 'about')), worksFor: reference('business'),
    });
    graph.push({
      '@type': 'WebSite', '@id': id('site'), name: business.name, url: url('/'), inLanguage: ['ca', 'es'], publisher: reference('business'),
    });
  }
  if (treatment?.service.verified) {
    const serviceUrl = url(treatmentUrl(treatment));
    graph.push({
      '@type': 'Service', '@id': serviceUrl + '#service', url: serviceUrl,
      name: treatment.data.name, description: treatment.data.intro,
      provider: business.postalAddress ? reference('business') : { '@type': 'Organization', name: business.name },
      serviceType: treatment.data.category, areaServed: business.areaServed,
      offers: { '@type': 'Offer', price: treatment.service.price, priceCurrency: 'EUR', url: serviceUrl },
    });
  }
  if (crumbs.length > 1) graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(({ label, href }, index) => ({
      '@type': 'ListItem', position: index + 1, name: label, item: url(href),
    })),
  });

  return graph.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') : undefined;
}
