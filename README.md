# KT Industries

Next.js App Router site for tyre pyrolysis and industrial resource recovery. TypeScript, Tailwind CSS, Framer Motion and GSAP power the public site. React Hook Form and Zod share enquiry rules with the Node API. MongoDB stores enquiries and Nodemailer sends notifications.

## Run locally

Use Node 24 and npm 11. Run these commands from the repository root.

```sh
npm ci
docker run --name kt-dev -p 127.0.0.1:27017:27017 -d mongo:8.0
cp -n .env.example .env.local
npm run dev
```

For subsequent starts run `docker start kt-dev` if stopped. Use this unauthenticated loopback database only for development with synthetic records. The site runs on port 3000. The public pages also work without a database. Missing storage returns an error on submission. Missing admin credentials disable login. Missing SMTP configuration leaves accepted records accessible in the dashboard and logs a notification failure.

## Settings

Supply secrets via the host's secret manager or ignored .env.local. Never prefix secrets with NEXT_PUBLIC_.

| Variable | Purpose |
|---|---|
| NEXT_PUBLIC_SITE_URL | Absolute public origin, no trailing slash. Set before building for canonical links, social cards, sitemap and robots. |
| MONGODB_URI | Include database name. In production use authenticated TLS and a dedicated least-privilege account. |
| ADMIN_PASSWORD | Strong random password of at least 16 characters for /admin. |
| SESSION_SECRET | Independent random signing key, minimum 32 bytes. Generate using openssl rand -hex 32. Rotate to invalidate existing sessions. |
| SMTP_HOST, SMTP_PORT | TLS mail service. Port 465 uses implicit TLS. Other ports require STARTTLS. |
| SMTP_USER, SMTP_PASS | Provider credentials for authenticated SMTP. |
| SMTP_FROM, ENQUIRY_TO | Verified sender and company inbox. |
| TRUST_PROXY | Only enable behind a trusted proxy that overwrites X-Real-IP and prevents direct access. |

## Structure

- src/app contains the homepage, [page] for the nine corporate and legal routes, products/[slug], admin, api/auth, api/enquiries, robots and sitemap.
- src/components contains reusable server sections, interactive controls and form.
- src/config/company.ts holds company, products, values, SEO, verified documents and metrics.
- src/lib contains database, mail, auth, validation and metadata helpers.
- public/images contains hero, products, infrastructure, process, sustainability and brand assets.

## Publication checklist

Set confirmed contact details, hours, map embed URL, WhatsApp digits, social URLs, history and leadership. Review product availability, intended applications, technical data, packaging, test reports and safety requirements. Populate product specs, sheet and packaging in the product mapping. Use public/documents for authorised files. Zero metrics and empty documents remain hidden. Review legal copy, consent, retention, regulatory obligations and access policies with the business before launch.

The tyre cutout, factory and material scenes are AI-generated illustrations made for this project, converted to local WebP files. No actual KT facility is depicted. The SVG is a temporary vector wordmark informed by the supplied reference. Replace with approved brand artwork, real photographs and optional factory video. Fonts are bundled locally via Fontsource packages under their included licences. Icons come from Lucide.

## Build, validation and deployment

```sh
npm run lint
npm run build
npm run typecheck
npm start
```

Deploy the repository root on a Next.js Node host supporting route handlers and after-response tasks. Use the build and start commands above, HTTPS, persistent MongoDB, backups, outbound SMTP access and secure environment bindings. Production session cookies require secure transport. Rebuild after changing public data. Static export is unsupported.

Verify /sitemap.xml, /robots.txt and all listed pages. Test keyboard navigation, reduced motion and widths 375, 768, 1024 and 1440. Submit an invalid form, then a synthetic enquiry on a product route. Check the selected product, database record, mail receipt, administrator login, search, filters, CSV export, status persistence and logout. Verify an unauthenticated GET to /api/enquiries returns 401. Run Lighthouse on the production server.

The per-process limit allows eight attempts per ten minutes per scope, shared by default. Configure a trusted proxy and distributed edge limits for production, including request body size limits. Monitor notification errors. Delivery occurs after database acceptance and has no automatic retry. The single-admin dashboard loads all records for filtering and CSV export. Add server pagination and background exports for high volumes.

### Browser regression tests

With the production server running locally, run `npm test` in a second terminal. Set `CHROME_PATH` if Chromium is outside /usr/bin/chromium and `TEST_PORT` if the server uses a port other than 3000. These Playwright tests cover sitemap routes, image decoding, four viewport sizes, keyboard focus in nested menus, enquiry topics, quote validation and anonymous API access. They use the original product catalogue and do not require admin credentials or create records.

Partnership and gas process enquiries collect business contact details and a message. Selecting a commercial product adds mandatory quantity, unit and delivery location fields. The API discards any stale shipping details when the topic changes to a non-commercial enquiry.

### Pyrolysis walkthrough

The landing page uses one lazy React Three Fiber canvas with Three.js geometry, Drei loaders, GSAP ScrollTrigger and Lenis. The seven navigation stops cover eight chapters because the tyre introduction and waste challenge share the first stop. Motion can be paused in favour of stills. Reduced motion, limited hardware, data saving and unavailable WebGL select the lightweight presentation. Optional Web Audio ambience consists of filtered noise and starts muted.

- Edit the chapter text, preparation option, camera shots and verified operating specifications in `src/config/experience.ts`. The illustrative size reduction system can be changed to whole-tyre feeding. Verify the available photos, operating method and equipment with KT before publication.
- The illustrative warehouse and stills in `public/images/story` were generated for this project. The still tyre is a render of the original procedural model with the previous tyre artwork on its sidewall. The 3D frame in `public/models/reactor.glb` is an original model. The Google Draco decoder files in `public/draco` come from Three.js and use the included Apache 2.0 licence.
- The prebuilt GLB ships with the site. Model authors can regenerate the uncompressed geometry with `node scripts/reactor.mjs`. To recompress the result, install `@gltf-transform/core@4.5.1`, `@gltf-transform/extensions@4.5.1` and `draco3dgltf@1.5.9` in a separate tools directory and run a copy of `scripts/compress.mjs` there with the project root as working directory.
- Test chapter navigation in both directions, product dialogs, keyboard access and the skip control with `npm test`. Also check the rendered lighting, chamber cutaway, pipeline and tank with WebGL enabled on the deployment device. The process is conceptual and the visuals are not an engineering simulation or operating instructions.
