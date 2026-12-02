# Aina Dermoestètica

A statically generated Catalan and Spanish website for a dermoesthetics practice. Astro renders every page, Tailwind CSS defines the design system and small TypeScript modules handle catalogue filters and appointment requests. There is no backend, client-side framework, analytics, embedded social feed or database.

## Run locally

Requires Node.js 22.12 or newer and npm. From this folder, run:

```sh
npm ci
npm run dev
```

For a production-mode preview, run `npm run build` and `npm run preview`. Open the URL printed by Astro. The preview has `noindex, follow`, illustrative content and a booking review flow with delivery disabled. The business’s Instagram handle was supplied in the brief. Its account content could not be verified and did not inform the visual identity.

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

The content collections validate fields, translations, duplicate routes and missing service records during the build. Treatment links pair the languages by stable service ID. The static sitemap includes both languages and direct HTML links cover all catalogue items regardless of filters.

## Appointment requests

Set `whatsapp` to the verified international number with digits only. Set `timezone` to the business’s IANA time zone, `slotMinutes` to the time increment and `advanceDays` to the horizon. Each `hours` entry contains a weekday from 1 (Monday) to 7 (Sunday) and `start` / `end` times in 24-hour format. Add two entries for a split shift. `demoHours` are used only for the preview.

The form offers preferences that fit the selected treatment within those hours. The visitor reviews the request, opens WhatsApp and chooses whether to send it. Aina confirms the appointment separately. The site does not store form entries. WhatsApp receives the prefilled text when the visitor opens the link. The privacy draft also flags the hosting provider for review. The date, time and message utilities are in `src/utils/booking.ts` so a future scheduling provider can replace the hours calculation independently of the layout. [WhatsApp click-to-chat format](https://faq.whatsapp.com/5913398998672934/)

## Quality checks

```sh
npm run check
npm run build
npx playwright install chromium
npm test
npm run lighthouse
```

Set `QA_SCREENSHOTS=1` for full-page captures at 390px and 1440px in `qa/screenshots/`. Playwright checks ten requested widths and a landscape viewport, navigation, both languages, booking, encoded WhatsApp delivery using an intercepted fixture, all generated links, and axe accessibility rules. Use `PLAYWRIGHT_CHROME=chrome` to use an installed Chrome. To run the optional Firefox and WebKit projects, install them with `npx playwright install firefox webkit` and set `PLAYWRIGHT_CROSS_BROWSER=1`.

Lighthouse CI runs three audits per page on the homepage, catalogue, first treatment and booking route. Run again with `LHCI_PROFILE=desktop` for desktop. Reports are written to `qa/lighthouse/`. If the example routes change, update `lighthouserc.cjs`. You can audit an already-running preview by setting `LHCI_BASE_URL` to its origin. Set `CHROME_PATH` to a Chrome executable if detection fails. Local runs measure lab performance and cannot measure production INP or search visibility. Preview audits report the real SEO penalty for `noindex`. Re-run on the launch build to evaluate all four 100-point acceptance targets.

## Deploy

1. Complete the pre-launch checklist below. Set `SITE_URL` to the final HTTPS origin in hosting environment variables or a local `.env` copied from `.env.example`. Optionally set `GOOGLE_SITE_VERIFICATION` from Search Console.
2. Run `npm run launch` and deploy `dist/`. The launch build validates the business, verified content and real booking hours. It enables indexing, sends WhatsApp requests to the configured number, and renders local business and service structured data.
3. For Cloudflare Pages, use a static project with build command `npm run launch`, output directory `dist` and Node.js 22.12 or newer. The root `404.html` and the nearest `es/404.html` supply branded 404 pages. On another host, configure directory indexes, truthful 404 responses and equivalent security/cache headers using `public/_headers` as a reference.
4. Verify the live HTTPS canonical URLs, sitemap and 404 responses. Verify the property in Search Console and submit `/sitemap-index.xml`. Re-run tests against the launch candidate and check the WhatsApp number on desktop and a phone.

## Pre-launch checklist

- [ ] Replace the sample catalogue with Aina’s confirmed services, prices, durations, availability, techniques and owner-approved precautions and descriptions.
- [ ] Supply and approve photographs of Aina, the workspace and treatments. Replace the illustrative images and captions and obtain the appropriate permissions for recognizable customers.
- [ ] Confirm the legal name, tax ID, address, city, phone, email, WhatsApp number, actual hours and business time zone. Add service area, coordinates and Google Business Profile if available.
- [ ] Verify the About copy and add any experience and qualifications Aina wants to publish.
- [ ] Review the privacy policy and legal notice with the business. Complete identity and privacy contact, lawful basis, processors, transfers, retention, rights and any booking or cancellation terms. [AEPD information requirements](https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-de-informacion)
- [ ] Review the Catalan and Spanish text, SEO snippets, image descriptions and social share previews.
- [ ] Mark reviewed pages and services `verified: true`, set business `launchReady: true`, configure `SITE_URL` and run the launch checks. Confirm the request is received during a supervised end-to-end test.
