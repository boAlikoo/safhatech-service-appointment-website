# The Gentleman's Cut

Safhatech Product 04 is an independently deployable, bilingual service and appointment request website. The Gentleman's Cut is a fictional Beirut barbershop. All portraits, gallery images, and storefront imagery are illustrative.

## Run locally

Use Node.js 22 LTS or newer, then run these commands from this directory.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Node test suite |
| `npm run lint` | Check the React and JavaScript source |
| `npm run validate` | Check JSON content, references, and asset paths |
| `npm run build` | Validate and build the static site into `dist/` |
| `npm run preview` | Serve the production build locally |

The stack is React with JavaScript, Vite, Tailwind CSS, and Lucide React. No server, database, or environment variables are required.

## Structure

- `src/App.jsx` composes the single page and manages selected preferences and appointment data.
- `src/components/` holds the navigation, service sections, form, and dialogs.
- `src/utils/` holds schedule, appointment, currency, and configuration rules.
- `src/data/` and `src/locales/` hold editable JSON content. See the [Customization Guide](CUSTOMIZATION_GUIDE.md).
- `public/images/` holds local optimized WebP photos. `public/favicon.svg` and `index.html` hold site metadata and the icon.
- `tests/` and `scripts/` hold tests and local validation.
- `src/styles.css` holds the visual design. Its "Parlour layer" adds the barber-pole stripes, numbered price board, ticket-style offer, framed portraits, and motion. `src/hooks/useReveal.js` adds scroll reveals. All colours come from `theme.json`. Visitors who prefer reduced motion get a static page.

## Demo and appointment rules

The form uses the business timezone, weekly hours, closures, and service duration to list preferred request times. A request needs manual confirmation. Demo mode shows the request with a copy action and uses blank contact fields. A live configuration can open a WhatsApp draft for the configured shop after the customer chooses to proceed. Only language and currency preferences are saved in browser storage. Names, phone numbers, and notes stay in the form and local preview until the visitor copies them or chooses to open a live WhatsApp draft.

Schedule intervals are same-day and can contain breaks. Booking windows count calendar days from the business date. The app does not track staff calendars, existing bookings, or holidays beyond configured closures. Browser clipboard access requires a secure page or localhost. The request preview also allows manual copying.

## Deploy

Import this folder as the root of a standalone Vercel project. Use the Vite preset, Node.js 22.x or newer, `npm ci`, `npm run build`, and output directory `dist`. Navigation uses anchors on the homepage. No route rewrite is required. Confirm public metadata, permissions for client photography, contact destinations, and real-device behavior before publishing. Native iPhone Safari and hosted Vercel checks are pending.
