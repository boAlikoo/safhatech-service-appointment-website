# Customize the Service & Appointment Website

Duplicate `Source-Code/` into an independent folder for each client. Keep these paths relative to that folder. Change the client's ID once and retain it for future updates so their language and currency storage stays isolated.

| File | What to edit |
| --- | --- |
| `src/data/business.json` | Identity, wordmark, address, timezone, hero, storefront, demo mode, and contact actions |
| `src/data/services.json` | Service names, prices, durations, order, and optional images or categories |
| `src/data/barbers.json` | Staff bios, portraits, specialties, and service eligibility |
| `src/data/offers.json` | Promotions, public dates, price, and linked service |
| `src/data/gallery.json` | Photo paths, descriptive alt text, and optional captions |
| `src/data/hours.json` | Weekly opening intervals and special closure dates |
| `src/data/settings.json` | Appointment window, time steps, language, currency, and toggles |
| `src/data/theme.json` | Main colors and contrast |
| `src/locales/en.json` and `ar.json` | UI wording, validation and WhatsApp text |
| `index.html` and `public/favicon.svg` | Crawler metadata, font imports, and favicon |

Routine changes use JSON and image files. Shared UI, form, and scheduling logic live in `src/components/` and `src/utils/`.

## Identity, contact, theme and photos

In `business.json`, customize `id` (such as `olive-studio`), `name`, `wordmark`, `signature`, `description`, and `address`. Use both translations. Set `timezone` to an IANA name such as `Asia/Beirut`. Replace each line of `hero.title` with a bilingual object and update `hero.description`, `hero.image`, and `hero.alt`. For a new location, replace `storefront.image` and `storefront.alt`, or set `storefront` to `null`.

Save client photos to `public/images/` under clear kebab-case names, such as `public/images/studio-hero.webp`. Reference them as `/images/studio-hero.webp`. Use a landscape for the hero and storefront and square portraits for staff. Update metadata in `index.html`, including an absolute HTTPS Open Graph image URL for the deployed website. Update the favicon and stylesheet font choices for both languages if needed.

In `theme.json`, adjust all relevant keys and preview contrast after changing `canvas`, `surface`, `bronze`, or `cream`. Keep six-digit hex values.

## Add or remove services

Append this object to `services.json`. Prices are in USD cents and durations are in minutes. Use `enabled: false` to keep an entry hidden. Remove linked offers and barber references before permanently deleting a service.

```json
{
  "id": "express-styling",
  "name": { "en": "Express Styling", "ar": "تصفيف سريع" },
  "description": { "en": "A polished finish in 20 minutes.", "ar": "تصفيف أنيق خلال عشرين دقيقة." },
  "priceCents": 1250,
  "duration": 20,
  "enabled": true,
  "order": 10
}
```

Optionally add `image` with a local path and `category` as a bilingual label.

## Staff and service eligibility

Add one object per barber, stylist, or therapist to `barbers.json`.

```json
{
  "id": "mira",
  "name": { "en": "Mira", "ar": "ميرا" },
  "role": { "en": "Stylist", "ar": "أخصائية تصفيف" },
  "description": { "en": "Specializes in modern styling.", "ar": "متخصصة في التصفيف العصري." },
  "portrait": "/images/mira.webp",
  "serviceIds": ["express-styling"],
  "years": 6,
  "enabled": true,
  "order": 1
}
```

Omit `serviceIds` for staff who provide every service. Add an optional `specialties` array of bilingual labels. A lone eligible person is selected automatically. An empty staff list hides the staff section and form selector. Two profiles center in a pair, and larger teams use a responsive grid.

## Add dated offers and gallery entries

```json
{
  "id": "styling-promo",
  "title": { "en": "Express Styling Offer", "ar": "عرض التصفيف السريع" },
  "description": { "en": "A seasonal styling offer.", "ar": "عرض موسمي على التصفيف." },
  "serviceId": "express-styling",
  "priceCents": 1000,
  "originalPriceCents": 1250,
  "startsOn": "2027-01-03",
  "endsOn": "2027-01-31",
  "enabled": true,
  "order": 1
}
```

A crossed-out comparison price appears only when `originalPriceCents` matches the linked service’s current regular price and exceeds the offer price. The service and offer each keep their configured USD-cent price. The appointment summary and draft use the price of the selected offer or service.

Dates are optional and inclusive in the business timezone. Leave either date out for an open-ended promotion. Duration comes from the linked service. An offer may also have a local `image`. Add more objects to expand the promotional grid. A single active offer appears as a banner.

Add a gallery object such as `{"id":"interior","image":"/images/interior.webp","alt":{"en":"Salon interior","ar":"داخل الصالون"}}`. Optionally add a bilingual `caption`. Keep IDs unique within each file.

## Opening hours, closures, and appointment limits

`hours.weekly` has seven arrays starting with Sunday, then Monday through Saturday. A closed day uses `[]`. A split Monday can use `[{"opens":"09:00","closes":"13:00"},{"opens":"15:00","closes":"19:00"}]`. Keep intervals ordered and within the same business day. Use `24:00` as a closing boundary. Add full-day special closures to `hours.closures`, such as `["2027-01-01"]`.

In `settings.json`, `appointment.intervalMinutes` sets the spacing from each opening time. `appointment.maxAdvanceDays` sets the maximum number of calendar days ahead. A preferred time must fit the entire service within a single interval. The time picker excludes past start times and checks the request again before preview.

## Currency, translations and features

Set `exchangeRate` to the business's configured LBP per USD. The demo uses `90000`. Use `defaultCurrency` of `"USD"` or `"LBP"` and `defaultLanguage` of `"en"` or `"ar"`. Keep matching keys in both locale files. Keep placeholders such as `{business}`, `{name}`, and `{years}` in their translated strings.

Set individual `settings.features` values to `false` to disable `barbers`, `offers`, `gallery`, `appointments`, `currency`, `language`, `status`, `phone`, `whatsapp`, `instagram`, or `maps`. When appointment requests are off, visitors can use configured contact actions.

## Enable live WhatsApp for a verified business

Keep `business.demo: true` and contact fields blank for the fictional demo. For an actual business, enter the client's verified international number in `business.contact.whatsapp` as digits only, with country code. Enter the verified optional phone in the same format and use verified HTTPS Instagram and Google Maps links. Leave unavailable contacts blank. Set `business.demo` to `false` and confirm the WhatsApp draft opens for the intended number. The visitor sends the request in WhatsApp. The business confirms it separately.

For a salon or spa, update the wordmark, imagery, service data, and locale labels for staff. Avoid editing form mechanics. A future local customization tool can read and write the plain JSON, validate references and asset paths before saving, and run the same validation script from this project.

Run `npm ci`, `npm run validate`, `npm test`, `npm run lint`, and `npm run build`. Preview with `npm run preview`. Verify both languages, currencies, image crops, schedule, and a complete request before handover.
