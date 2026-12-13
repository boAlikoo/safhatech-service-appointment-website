import assert from 'node:assert/strict';
import test from 'node:test';
import { activeOffers, activeOrdered, appointmentMessage, blankRequest, eligibleBarbers, offerComparisonPrice, priceLabel, validateRequest, whatsappUrl } from '../src/utils/appointment.js';
import { businessClock, openingStatus, requestTimes, validDate } from '../src/utils/schedule.js';
import { validateConfig } from '../src/utils/config.js';
import { readConfig, assetExists } from '../scripts/validate.js';

const data = readConfig();
const { business, services, barbers, offers, hours, settings, en, ar } = data;
const clock = { date: '2026-12-14', minute: 10 * 60 + 5 };
const policy = settings.appointment;
const context = { services, barbers, offers, hours, clock, policy };
const valid = { ...blankRequest, serviceId: 'haircut-beard', offerId: 'signature-package', barberId: 'karim', date: clock.date, time: '10:30', name: '  Jana  ' };

test('formats USD cents and LBP consistently', () => {
  assert.equal(priceLabel(1325, 'USD', 'en-US', 90000), '$13.25');
  assert.match(priceLabel(1325, 'LBP', 'en-US', 90000), /1,192,500/);
  assert.match(priceLabel(1300, 'LBP', 'ar-LB', 90000), /١[٬,]١٧٠[٬,]٠٠٠/);
});

test('uses Beirut local time across midnight and summer time', () => {
  assert.deepEqual(businessClock(new Date('2026-12-13T22:30:00Z'), business.timezone), { date: '2026-12-14', minute: 30 });
  assert.deepEqual(businessClock(new Date('2026-07-13T07:30:00Z'), business.timezone), { date: '2026-07-13', minute: 630 });
  assert.equal(openingStatus(hours, { date: clock.date, minute: 599 }), undefined);
  assert.ok(openingStatus(hours, { date: clock.date, minute: 600 }));
  assert.equal(openingStatus(hours, { date: clock.date, minute: 1200 }), undefined);
});

test('rejects closed, past, invalid and far-out dates', () => {
  assert.equal(validDate('2026-02-30'), false);
  for (const date of ['2026-12-13', '2026-12-20', '2027-01-15', '2026-13-14']) {
    assert.deepEqual(requestTimes(hours, clock, date, 30, policy), []);
  }
});

test('respects remaining time, duration, splits and special closures', () => {
  const times = requestTimes(hours, clock, clock.date, 45, policy);
  assert.equal(times[0], '10:30');
  assert.equal(times.at(-1), '19:00');
  assert.deepEqual(requestTimes(hours, { ...clock, minute: 1195 }, clock.date, 30, policy), []);
  const closure = { ...hours, closures: [clock.date] };
  assert.equal(openingStatus(closure, clock), undefined);
  assert.deepEqual(requestTimes(closure, clock, clock.date, 30, policy), []);
  const split = structuredClone(hours);
  split.weekly[1] = [{ opens: '10:00', closes: '11:00' }, { opens: '16:00', closes: '17:00' }];
  assert.deepEqual(requestTimes(split, clock, clock.date, 45, policy), ['16:00']);
});

test('offers are inclusive in business time and require an active linked service', () => {
  const dated = [{ ...offers[0], startsOn: '2026-12-14', endsOn: '2026-12-15' }];
  assert.equal(activeOffers(dated, services, '2026-12-13').length, 0);
  assert.equal(activeOffers(dated, services, '2026-12-14').length, 1);
  assert.equal(activeOffers(dated, services, '2026-12-15').length, 1);
  assert.equal(activeOffers(dated, services, '2026-12-16').length, 0);
  assert.equal(activeOffers(dated, [], clock.date).length, 0);
  assert.equal(activeOffers([{ ...dated[0], enabled: false }], services, clock.date).length, 0);
});

test('supports zero, one, two, three and five active staff and offers', () => {
  for (const size of [0, 1, 2, 3, 5]) {
    const staff = Array.from({ length: size }, (_, n) => ({ ...barbers[0], id: 'staff-' + n }));
    const promos = Array.from({ length: size }, (_, n) => ({ ...offers[0], id: 'promo-' + n }));
    assert.equal(eligibleBarbers(activeOrdered(staff), valid.serviceId).length, size);
    assert.equal(activeOffers(promos, services, clock.date).length, size);
  }
});

test('barber eligibility validates choice and automatically selects a sole eligible barber', () => {
  const staff = [{ ...barbers[0], serviceIds: ['classic'] }, barbers[1]];
  assert.deepEqual(eligibleBarbers(staff, valid.serviceId).map(({ id }) => id), ['karim']);
  assert.equal(validateRequest({ ...valid, barberId: '' }, { ...context, barbers: staff }).barber.id, 'karim');
  assert.equal(validateRequest({ ...valid, barberId: 'ahmad' }, { ...context, barbers: staff }).errors.barberId, 'invalidBarber');
});

test('validates and trims appointment data, rejecting stale time and offer', () => {
  const result = validateRequest({ ...valid, phone: ' +961 (1) 234-567 ', notes: '  Please confirm & advise  ' }, context);
  assert.deepEqual(result.errors, {});
  assert.equal(result.name, 'Jana');
  assert.equal(result.phone, '+961 (1) 234-567');
  assert.equal(result.notes, 'Please confirm & advise');
  assert.deepEqual(validateRequest({ ...valid, time: '10:00', name: ' ', phone: 'ABC' }, { ...context, offers: [] }).errors,
    { offerId: 'invalidOffer', time: 'invalidTime', name: 'invalidName', phone: 'invalidPhone' });
});

test('English and Arabic messages contain offer, currency, barber and encoded notes', () => {
  const request = validateRequest({ ...valid, notes: 'Ask & confirm?' }, context);
  const english = appointmentMessage(request, { business, lang: 'en', locale: 'en-US', t: en, currency: 'USD', rate: 90000 });
  const arabic = appointmentMessage(request, { business, lang: 'ar', locale: 'ar-LB', t: ar, currency: 'LBP', rate: 90000 });
  assert.match(english, /Haircut & Beard Package/);
  assert.match(english, /Price: \$13/);
  assert.match(english, /Karim/);
  assert.match(arabic, /باقة قصّ الشعر واللحية/);
  assert.match(arabic, /LBP/);
  assert.equal(whatsappUrl(business, english), null);
  const fixture = { ...business, demo: false, contact: { whatsapp: '12025550100' } };
  assert.equal(new URL(whatsappUrl(fixture, arabic)).searchParams.get('text'), arabic);
  assert.match(whatsappUrl(fixture, english), /%26/);
});

test('validates demo data and rejects broken identities, references, prices, dates and paths', () => {
  assert.deepEqual(validateConfig(data, assetExists), []);
  const invalid = structuredClone(data);
  invalid.services.push({ ...invalid.services[0], duration: -1 });
  invalid.offers[0].serviceId = 'missing';
  invalid.offers[0].endsOn = '2026-02-30';
  invalid.barbers[0].portrait = '/images/../public.png';
  invalid.business.demo = false;
  const errors = validateConfig(invalid, assetExists).join('\n');
  for (const match of ['unique lowercase ID', 'duration', 'existing service', 'YYYY-MM-DD', 'local image', 'Live appointment']) {
    assert.ok(errors.includes(match));
  }
});

test('offer comparison only uses the linked service’s current regular price', () => {
  const offer = { priceCents: 1300, originalPriceCents: 1500 };
  assert.equal(offerComparisonPrice(offer, { priceCents: 1500 }), 1500);
  assert.equal(offerComparisonPrice(offer, { priceCents: 1300 }), null);
  assert.equal(offerComparisonPrice(offer, { priceCents: 1600 }), null);
  assert.equal(offerComparisonPrice({ priceCents: 1200 }, { priceCents: 1500 }), null);
});
