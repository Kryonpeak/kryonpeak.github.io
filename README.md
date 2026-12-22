# KryonPeak website concept gallery

Public organization homepage: https://kryonpeak.github.io/

The homepage is static HTML, CSS and vanilla JavaScript hosted on GitHub Pages. It does not require a build, framework, database or API token. The private source repositories and demo deployment repositories are separate.

## Add a future website

1. Deploy the compiled demo to its own **public** `Kryonpeak/<name>-demo` repository and enable GitHub Pages. Keep its original source repository private.
2. Test the demo at `https://kryonpeak.github.io/<name>-demo/`.
3. Capture the published homepage and add the screenshot to `previews/<name>.jpg`.
4. Append one record to `projects.json` using the existing records as a template. Supply a unique id, title, subtitle, category, specialty, description, featured tags, page count, ISO publication date, project path, thumbnail and alt text. Add French translations in the `fr` object for subtitle, category, specialty, description, tags, and thumbnailAlt. Include `startingPriceMad` (a positive whole number in MAD) when a starting price has been approved; otherwise the card shows “On request”.
5. Commit both changes to the `main` branch of this repository. The directory will republish from GitHub Pages. The gallery derives the category filters, counts, search index, pricing, and ordering from this file; no HTML or CSS changes are required.

The homepage intentionally lists only explicitly added concepts, not every public repository in the organization. All demo paths must be same-origin and end in `-demo/`. This prevents an accidental publication of unrelated projects. Preview screenshots are optional; if omitted, a title card is shown.

## Catalog fields

See `projects.json`. Categories and tags are strings. Future categories appear automatically. Search matches the title, subtitle, sector, specialty, description and tags. The gallery supports sharing search/filter URLs and interactive desktop/mobile previews in an iframe, with a separate full-site link.

Keep the demos in demonstration mode (do not collect real personal data).

## Pricing and contact

Prices are indicative starting prices for a custom website, not fixed quotes. Ongoing visibility services are scoped separately. The single public business WhatsApp number is configured in `contact.json` in international format (digits only, no plus sign). All project inquiry links use that number and include the project title and demo URL in a prefilled message. There is no checkout, payment handling, or personal-data collection on the gallery.

## Languages

French is the default for new visitors. Visitors can switch between French and English, and their choice is remembered locally. English project fields are the top-level catalog fields, and each project's `fr` object supplies French translations for subtitle, category, specialty, description, tags and thumbnailAlt. Keep the top-level category consistent across projects in the same sector; it is the stable filter key. Both languages are searchable, and WhatsApp inquiries are generated in the selected language. The standalone demos retain their own original language and content.

## Manual catalog editor

Open https://kryonpeak.github.io/admin/ to manage starting prices in MAD and French/English tags for any catalog entry. The editor reads the current catalog, preserves other fields, previews edits, and checks whether the published catalog changed before preparing a JSON replacement. Copy or download the prepared file, open the linked GitHub editor, replace the entire contents of `projects.json`, and commit to main. GitHub Pages republishes automatically. Re-check that no new commits have occurred before saving. There is no private admin server or token on GitHub Pages: the editor is publicly accessible but only an authorized GitHub contributor can publish. The page is not linked from the public gallery and requests no indexing.
