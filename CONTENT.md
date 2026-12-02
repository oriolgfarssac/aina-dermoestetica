# Editing the website

Each page has one Markdown file per language. The Catalan version is under `ca` and the Spanish version is under `es`. Edit both so visitors see the same information. To see the result as you work, run `npm run dev` and open the local address it prints.

## Change a page

1. Open a file in `src/content/pages/ca/` or `src/content/pages/es/`. For example, `home.md` is the homepage and `booking.md` is the appointment page.
2. Edit the values between the two lines made up of `---`. Keep the field names, indentation, and dashes that mark list items. Use quotes around text that contains a colon followed by a space.
3. Use `seo.title` and `seo.description` to change the title and description used by search engines. Describe the specific page. Add the actual location in natural language once confirmed where relevant.
4. Edit the plain Markdown below the second `---` for the legal pages. Use `##` for section headings. Leave the existing `type` and `locale` values intact.
5. Update the equivalent file in the other language and run `npm run check` and `npm run build`. Avoid changing published slugs without adding permanent redirects in your hosting configuration.

The homepage sections come from `home.md`. Common navigation, footer, treatment-detail labels and photo captions are in the two `src/content/shared/navigation-*.md` files.

## Update or add a treatment

1. To change the price or duration, edit the treatment’s single file in `src/content/services/`. Enter `price` as a number in euros and `duration` as a whole number in minutes. Both languages, the cards and the booking form read those values.
2. To add a treatment, copy a shared service file and rename it with a short ID, for example `facial-suau.md`. Use lowercase letters, numbers and hyphens. Set `order` to a number, `available` to control whether it can be requested, and `featured` to show an available treatment on the homepage.
3. Copy a treatment file in each language folder. In both, set `treatment` to the new shared filename without `.md`. Give each language a clear, unique `slug`, its own name, description, photo text, FAQs and SEO fields. Write the long description below the second `---`.
4. The shared `category` is a short filter ID. Use the same translated label in every treatment that belongs to that category in a given language.
5. Rebuild. The catalogue, detail pages, booking list, sitemap and language links update automatically. Booking only lists available treatments. An unavailable treatment stays discoverable with its appointment link removed.

## Change photos

Put images in `src/assets/images/`. A photo setting uses a source path relative to the Markdown file and an `alt` description in the visitor’s language. The existing relative paths can be used as a model. Each treatment supports a main `photo` and a list of `gallery` images. Pages may also specify a `social` image. Prefer a wide crop for social cards. Astro builds responsive AVIF and WebP files. Replace the homepage’s `heroCaption` with an accurate credit or remove the field.

The five current WebP files are fictional illustrations generated with the built-in ImageGen tool. They should be replaced before launch. The image briefs were a fictional facial treatment in window light (`hero.webp`), a fictional linen treatment studio (`studio.webp`), towels and a ceramic bowl (`cleanse.webp`), a serum bottle on olive stone (`hydrate.webp`), and a facial massage on a model (`massage.webp`).

## Change business information and booking

Open `src/content/shared/business.md`. Add the verified fields under their existing settings, following the [configuration instructions](README.md#appointment-requests). Telephone begins with `+`. The WhatsApp number uses digits only. Use `hours` for the real schedule and `demoHours` for preview only. A weekday uses 1 for Monday through 7 for Sunday. A split schedule is two lines for the same day. Quote the times, such as `"09:30"`.

Leave `verified` and `launchReady` false until the business has approved the relevant copy, prices, photography and details. Work through the [pre-launch checklist](README.md#pre-launch-checklist) before requesting an indexable build.

<details>
<summary>ImageGen prompts used for the preview</summary>

- `hero.webp` — Editorial skincare campaign photograph for a Catalan independent esthetics website, portrait composition 2:3. Close-up of a woman with eyes closed reclining during a facial, center and right of frame, professional hands gently cradling her jaw and forehead, cream linen treatment towel, warm directional window light and beautiful natural skin texture, shadows softly defined. Dusty olive background, warm ivory, golden natural skin. Understated Mediterranean skincare magazine, real film look. No lettering, no logos, no watermark. This is illustrative and depicts fictional models.
- `studio.webp` — Portrait editorial photograph for Mediterranean skincare website. Quiet anonymous esthetics studio still life, beige linen treatment bed and softly folded towels, simple dark wood stool, olive branch out of focus near plaster wall, midday slanted shadow. Warm subtle contrast, architectural design magazine, no people, no text, realistic, 2:3 portrait. Fictional space.
- `cleanse.webp` — Landscape macro editorial skincare still life at 3:2: ivory folded terry towels, a handmade creamy ceramic bowl of transparent water and a soft fan brush resting on pale warm travertine. Directional sunlight and soft shadow, realistic premium independent beauty magazine photography; no text or labels.
- `hydrate.webp` — Landscape 3:2 macro editorial image for skincare website: clear drops of serum and unmarked amber glass dropper bottle on textured olive-green stone, shades of moss and warm sunlight, grounded realistic editorial still life, no text.
- `massage.webp` — Landscape 3:2 editorial photograph, fictional model receiving gentle facial massage, close crop of fingertips near cheek and temple, natural skin and loosely folded ivory linen, muted warm olive and beige styling, subtle shadow, no text, realistic.

</details>
