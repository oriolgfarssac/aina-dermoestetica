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

1. To change the price or duration, edit the treatment’s single file in `src/content/services/`. Enter `price` as a number in euros. Add `duration` as a whole number in minutes when it has been confirmed. Both languages, the catalogue and the booking form read those values.
2. To add a treatment, copy a shared service file and rename it with a short ID, for example `facial-suau.md`. Use lowercase letters, numbers and hyphens. Set `order` to a number and `available` to control whether it can be requested.
3. Copy a treatment file in each language folder. In both, set `treatment` to the new shared filename without `.md`. Give each language a clear, unique `slug`, its own name, description and SEO fields. Add a relevant photo or FAQs if available. Write the long description below the second `---`.
4. The shared `category` is a short category ID. Use the same translated label in every treatment that belongs to that category in a given language.
5. Rebuild. The catalogue, detail pages, booking list, sitemap and language links update automatically. Booking only lists available treatments. An unavailable treatment stays discoverable with its appointment link removed.

## Change photos

Put images in `src/assets/images/`. A photo setting uses a source path relative to the Markdown file and an `alt` description in the visitor’s language. The existing relative paths can be used as a model. Each treatment supports a main `photo` and a list of `gallery` images. Pages may also specify a `social` image. Prefer a wide crop for social cards. Astro builds responsive AVIF and WebP files. Replace the homepage’s `heroCaption` with an accurate credit or remove the field.

The live assets in `src/assets/images/aina/` derive from the supplied photographs. The homepage uses a cropped photograph from the consultation, and the About section uses Aina’s portrait. Treatment cards are text-only. On the detail pages, deep facial cleansing shows the facial equipment and microneedling shows the device cartridge. The crops exclude customers. The original patient photos, procedure close-ups and before-and-after comparisons are kept outside the repository. The treatment poster is the source for the street address and was not used as a web asset.

## Change business information and booking

Open `scripts/availability.html` in a browser to choose available dates with the date picker. Load the current `src/content/shared/availability.json` if you want to edit an existing schedule. Download the updated file, replace the shared JSON file, and redeploy. The booking page then accepts requests only for those dates within the existing booking window. Use `[]` to close requests or `null` to accept preferred dates as before. Opening hours still control the times offered when configured.

Open `src/content/shared/business.md`. Add the verified fields under their existing settings, following the [configuration instructions](README.md#appointment-requests). Telephone begins with `+` and supplies the WhatsApp number by default. Override with `whatsapp` only if a separate number is used. Leave `hours: []` to accept a preferred time. A weekday uses 1 for Monday through 7 for Sunday. A split schedule is two lines for the same day. Quote the times, such as `"09:30"`.

Service `verified` records approval of the listing and price. Keep the legal pages unverified and `launchReady` false until the publication review is complete. Work through the [pre-launch checklist](README.md#pre-launch-checklist) before requesting an indexable build.
