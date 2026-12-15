import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const locale = z.enum(['ca', 'es']);
const fileId = ({ entry }: { entry: string }) => entry.replace(/\\/g, '/').replace(/\.md$/, '');
const seo = z.object({ title: text, description: text });
const section = z.object({ title: text, description: text });
const hours = z.object({ day: z.number().int().min(1).max(7), start: time, end: time })
  .refine(({ start, end }) => start < end, 'Opening time must come before closing time');

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.md', generateId: fileId }),
  schema: ({ image }) => {
    const photo = z.object({ src: image(), alt: text });
    const base = z.object({ locale, slug: slug.optional(), seo, kicker: text, title: text, intro: text, verified: z.boolean().default(false), social: photo.optional() });
    return z.discriminatedUnion('type', [
      base.extend({ type: z.literal('home'), emphasis: text, hero: photo, heroCaption: text.optional(), primary: text, secondary: text, about: section.extend({ kicker: text, photo, cta: text }), gallery: z.object({ title: text, photos: z.array(photo).min(1) }), values: z.object({ title: text, paragraphs: z.array(text).min(1), items: z.array(section).min(1) }), appointment: section }),
      base.extend({ type: z.literal('treatments'), categoriesLabel: text, empty: text, fillersIntro: z.array(text).min(1) }),
      base.extend({ type: z.literal('about'), photo, philosophy: section, values: z.array(section).min(1), credentials: z.array(text).default([]), appointment: section }),
      base.extend({ type: z.literal('booking'), calendarLabel: text, noAvailableDays: text, form: z.object({ treatment: text, chooseTreatment: text, date: text, time: text, chooseTime: text, name: text, review: text, reviewTitle: text, amend: text, send: text, deliveryPending: text, noTimes: text, noTreatments: text, duration: text, price: text, confirmation: text, privacy: text, dateError: text, timeError: text, treatmentError: text, nameError: text, javascript: text, greeting: text, request: text, availability: text, closing: text }) }),
      base.extend({ type: z.literal('contact'), channels: text, location: text, hours: text, pendingLocation: text, pendingHours: text, directions: text, appointment: section }),
      base.extend({ type: z.literal('legal') }),
      base.extend({ type: z.literal('privacy') }),
      base.extend({ type: z.literal('404'), back: text }),
    ]);
  },
});

const treatments = defineCollection({
  loader: glob({ base: './src/content/treatments', pattern: '**/*.md', generateId: fileId }),
  schema: ({ image }) => {
    const photo = z.object({ src: image(), alt: text });
    return z.object({
      locale, treatment: slug, slug, name: text, category: text, intro: text, seo, photo: photo.optional(),
      gallery: z.array(photo).default([]), benefits: z.array(text).default([]), suitability: text.optional(),
      preparation: text.optional(), aftercare: text.optional(), precautions: text.optional(),
      faq: z.array(z.object({ question: text, answer: text })).default([]),
    });
  },
});

const services = defineCollection({
  loader: glob({ base: './src/content/services', pattern: '*.md' }),
  schema: z.object({
    category: slug, price: z.number().nonnegative().multipleOf(0.01), duration: z.number().int().positive().optional(),
    order: z.number().int(), available: z.boolean(), verified: z.boolean(),
  }),
});

const business = defineCollection({
  loader: glob({ base: './src/content/shared', pattern: 'business.md' }),
  schema: z.object({
    name: text, instagram: z.string().url(), timezone: text, launchReady: z.boolean(),
    owner: text.optional(), taxId: text.optional(), email: z.string().email().optional(),
    phone: z.string().regex(/^\+[1-9]\d{6,14}$/).optional(), whatsapp: z.string().regex(/^[1-9]\d{6,14}$/).optional(),
    postalAddress: z.object({ street: text, locality: text, region: text.optional(), postalCode: text.optional(), country: z.string().length(2) }).optional(),
    geo: z.object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) }).optional(),
    areaServed: z.array(text).optional(), googleBusiness: z.string().url().optional(),
    hours: z.array(hours),
    slotMinutes: z.number().int().positive().max(120), advanceDays: z.number().int().positive().max(365),
  }),
});

const navigation = defineCollection({
  loader: glob({ base: './src/content/shared', pattern: 'navigation-*.md' }),
  schema: z.object({
    home: text, treatments: text, about: text, booking: text, contact: text, privacy: text, legal: text,
    skip: text, menu: text, language: text, navigation: text, footerNavigation: text, breadcrumbs: text,
    strapline: text, instagram: text, phone: text, email: text, details: text,
    gallery: text, benefits: text, suitability: text, preparation: text, aftercare: text, precautions: text,
    faq: text, related: text, unavailable: text,
    openingHours: text, upcoming: text,
  }),
});

export const collections = { pages, treatments, services, business, navigation };
