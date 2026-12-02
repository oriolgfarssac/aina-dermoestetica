# Aina Dermoestètica

A statically generated Catalan and Spanish website for Aina Dermoestètica in Barcelona. Astro renders every page, Tailwind CSS defines the design system and a small TypeScript module handles appointment requests. There is no backend, client-side framework, analytics, embedded social feed or database.

## Run locally

Requires Node.js 22.12 or newer and npm. From this folder, run:

```sh
npm ci
npm run dev
```

For a production-mode preview, run `npm run build` and `npm run preview`. Open the URL printed by Astro. The preview has `noindex, follow` and uses the official treatments, prices, address and WhatsApp number. A test request reaches Aina only if someone sends the prefilled message in WhatsApp.

## Edit content

See [CONTENT.md](CONTENT.md) for a step-by-step guide.

| What to change | Where |
| --- | --- |
| Localized page copy, slugs and metadata | `src/content/pages/ca/` and `src/content/pages/es/` |
| Treatment details and localized slugs | `src/content/treatments/ca/` and `src/content/treatments/es/` |
| Price, duration, category key, availability and order | One file per treatment in `src/content/services/` |
| Contact details, hours, WhatsApp and booking rules | `src/content/shared/business.md` |
| Navigation, common labels and captions | `src/content/shared/navigation-ca.md` and `navigation-es.md` |
| Local photography and share images | `src/assets/images/` |
| Colours, typography and layout | `src/styles/global.css` |

The content collections validate fields, translations, duplicate routes and missing service records during the build. Treatment links pair the languages by stable service ID. The static sitemap includes both languages, and catalogue category links work without JavaScript.

## Appointment requests

Set `phone` to the verified international number with a leading `+`. The site uses the same number for WhatsApp. If those numbers differ, set `whatsapp` to the separate international number with digits only. Set `timezone` to the business’s IANA time zone and `advanceDays` to the request horizon.

Leave `hours: []` until opening hours are confirmed. Customers can then type a preferred time. To use a list of times based on opening hours, set `slotMinutes` and add a weekday from 1 (Monday) to 7 (Sunday), a `start` and an `end` in 24-hour format to each entry. Use two entries for a split shift. When a treatment has a confirmed duration, the form checks that it fits before closing.

The visitor reviews the request, opens WhatsApp and sends the prefilled message there. Aina confirms availability separately. The site does not store form entries. WhatsApp receives the prefilled text when the visitor opens the link. The privacy draft also flags the hosting provider for review. [WhatsApp click-to-chat format](https://faq.whatsapp.com/5913398998672934/)

## Quality checks

```sh
npm run check
npm run build
npx playwright install chromium
npm test
npm run lighthouse
```

Set `QA_SCREENSHOTS=1` for full-page captures at 390px and 1440px in `qa/screenshots/`. Playwright checks ten viewport widths and a landscape viewport, navigation, both languages, every treatment’s price and structured data, booking, encoded WhatsApp URLs, generated links, and axe accessibility rules. It does not send WhatsApp messages. Use `PLAYWRIGHT_CHROME=chrome` to use an installed Chrome. To run the optional Firefox and WebKit projects, install them with `npx playwright install firefox webkit` and set `PLAYWRIGHT_CROSS_BROWSER=1`.

Lighthouse CI runs three audits per page on the homepage, catalogue, deep facial cleansing and booking routes. Run again with `LHCI_PROFILE=desktop` for desktop. Reports are written to `qa/lighthouse/`. If the audited routes change, update `lighthouserc.cjs`. You can audit an already-running preview by setting `LHCI_BASE_URL` to its origin. Set `CHROME_PATH` to a Chrome executable if detection fails. Local runs measure lab performance and cannot measure production INP or search visibility. Preview audits report the SEO penalty for `noindex`. Re-run on the launch build to evaluate all four 100-point acceptance targets.

## Deploy

1. Complete the pre-launch checklist below. Set `SITE_URL` to the final HTTPS origin in hosting environment variables or a local `.env` copied from `.env.example`. Optionally set `GOOGLE_SITE_VERIFICATION` from Search Console.
2. Run `npm run launch` and deploy `dist/`. The launch build validates the business and content approval fields. It enables indexing and declares the sitemap in `robots.txt`.
3. For Cloudflare Pages, use a static project with build command `npm run launch`, output directory `dist` and Node.js 22.12 or newer. The root `404.html` and the nearest `es/404.html` supply branded 404 pages. On another host, configure directory indexes, truthful 404 responses and equivalent security/cache headers using `public/_headers` as a reference.
4. Verify the live HTTPS canonical URLs, sitemap and 404 responses. Verify the property in Search Console and submit `/sitemap-index.xml`. Re-run tests against the launch candidate and check the WhatsApp number on desktop and a phone.

## Pre-launch checklist

- [x] Add the supplied 13 services and official prices in both languages.
- [x] Add the supplied contact number and the Barcelona address shown on the treatment poster.
- [ ] Confirm the legal name, tax ID and contact email. Add treatment durations, hours, postcode and Google Business Profile when available.
- [ ] Have the responsible professional review the clinical wording for microneedling, chemical peels, skinbooster, mesotherapies, the collagen inducer and all five fillers. Obtain approval for any contraindications, preparation, aftercare, intended effects or product-specific information before adding it.
- [ ] Confirm website use permission before adding photographs of recognizable clients. Obtain the exact treatment, timing and approval for any result comparison before publishing it.
- [ ] Verify the About copy and add any experience and qualifications Aina wants to publish.
- [ ] Review the privacy policy and legal notice with the business. Complete identity and privacy contact, lawful basis, processors, transfers, retention, rights and any booking or cancellation terms. [AEPD information requirements](https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-de-informacion)
- [ ] Review the Catalan and Spanish text, SEO snippets, image descriptions and social share previews.
- [ ] Mark reviewed pages and services `verified: true`, set business `launchReady: true`, configure `SITE_URL` and run the launch checks. Confirm the request is received during a supervised end-to-end test.
