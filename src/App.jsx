import { useEffect, useState } from 'react';
import { Header, Contact, Footer } from './components/Layout.jsx';
import { Barbers, Offers, Services } from './components/Sections.jsx';
import { Gallery } from './components/Dialogs.jsx';
import Appointment from './components/Appointment.jsx';
import business from './data/business.json';
import serviceData from './data/services.json';
import barberData from './data/barbers.json';
import offerData from './data/offers.json';
import gallery from './data/gallery.json';
import hours from './data/hours.json';
import settings from './data/settings.json';
import theme from './data/theme.json';
import en from './locales/en.json';
import ar from './locales/ar.json';
import { activeOffers, activeOrdered, blankRequest, eligibleBarbers, offerComparisonPrice, priceLabel } from './utils/appointment.js';
import { businessClock, openingStatus, requestTimes, timeLabel } from './utils/schedule.js';
import { useReveal } from './hooks/useReveal.js';

const storageKey = 'safhatech:' + business.id + ':preferences';
const { features, appointment: policy, exchangeRate } = settings;
const services = activeOrdered(serviceData);
const barbers = features.barbers ? activeOrdered(barberData) : [];
const offers = features.offers ? offerData : [];
const themeStyle = Object.fromEntries(Object.entries(theme).map(([key, value]) => ['--shop-' + key, value]));

function initialPreferences() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

export default function App() {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [form, setForm] = useState(blankRequest);
  const [now, setNow] = useState(() => new Date());
  const lang = features.language && ['en', 'ar'].includes(preferences.lang) ? preferences.lang : settings.defaultLanguage;
  const currency = features.currency && ['USD', 'LBP'].includes(preferences.currency) ? preferences.currency : settings.defaultCurrency;
  const locale = lang === 'ar' ? 'ar-LB' : 'en-US';
  const t = lang === 'ar' ? ar : en;
  const price = (cents) => priceLabel(cents, currency, locale, exchangeRate);
  const clock = businessClock(now, business.timezone);
  const open = openingStatus(hours, clock);
  const active = activeOffers(offers, services, clock.date).map((offer) => {
    const service = services.find(({ id }) => id === offer.serviceId);
    return { ...offer, duration: service.duration, comparisonPriceCents: offerComparisonPrice(offer, service) };
  });
  const booking = features.appointments && services.length > 0;
  const showGallery = features.gallery && gallery.length > 0;
  const nav = ['home', services.length && 'services', barbers.length && 'barbers', active.length && 'offers', showGallery && 'gallery', 'contact'].filter(Boolean);

  useReveal(lang + currency);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = business.name[lang] + ' | ' + business.signature[lang];
    try {
      localStorage.setItem(storageKey, JSON.stringify({ lang, currency }));
    } catch {
      // Preferences remain available in this tab when storage is blocked.
    }
  }, [lang, currency]);

  useEffect(() => {
    const refresh = () => setNow(new Date());
    let timer;
    function tick() {
      refresh();
      timer = setTimeout(tick, 60000 - (Date.now() % 60000));
    }
    tick();
    document.addEventListener('visibilitychange', refresh);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', refresh); };
  }, []);

  function choose(selection) {
    setForm((current) => {
      const next = { ...current, ...selection };
      if (selection.serviceId) {
        next.offerId = selection.offerId ?? '';
        if (!eligibleBarbers(barbers, next.serviceId).some(({ id }) => id === next.barberId)) next.barberId = '';
      } else if (selection.barberId && !eligibleBarbers(barbers, next.serviceId).some(({ id }) => id === selection.barberId)) {
        next.serviceId = '';
        next.offerId = '';
      }
      const duration = services.find(({ id }) => id === next.serviceId)?.duration;
      if (!requestTimes(hours, clock, next.date, duration, policy).includes(next.time)) next.time = '';
      return next;
    });
    const target = document.getElementById('appointment-heading');
    requestAnimationFrame(() => { target?.focus({ preventScroll: true }); target?.scrollIntoView(); });
  }

  return <div className="site" style={themeStyle}>
    <a className="skip" href="#content">{t.skip}</a>
    <Header {...{ business, nav, lang, currency, settings, booking, t }}
      setLang={(value) => setPreferences((current) => ({ ...current, lang: value }))}
      setCurrency={(value) => setPreferences((current) => ({ ...current, currency: value }))} />
    <main id="content">
      <section className="hero" id="home" aria-labelledby="hero-heading">
        <img src={business.hero.image} alt={business.hero.alt[lang]} fetchPriority="high" />
        <span className="hero-pole" aria-hidden="true" />
        <div className="shell hero-content">
          {features.status && <p className={'opening' + (open ? ' is-open' : '')}><span />{open ? t.open : t.closed}
            {open && <> · <bdi>{timeLabel(open.opens, locale)} – {timeLabel(open.closes, locale)}</bdi></>}</p>}
          <h1 id="hero-heading">{business.hero.title.map((line, index) => <span key={line.en} className="hero-line" style={{ '--i': index }}><span>{line[lang]}</span>{' '}</span>)}</h1>
          <p className="hero-description">{business.hero.description[lang]}</p>
          <div className="hero-actions">
            {booking ? <a href="#appointment" className="button primary">{t.request}</a> :
              <a href="#contact" className="button primary">{t.contact}</a>}
            {!!services.length && <a href="#services" className="button secondary">{t.explore}</a>}
          </div>
        </div>
      </section>
      {!!services.length && <Services {...{ services, lang, t, price, choose, booking }} />}
      {!!barbers.length && <Barbers {...{ barbers, lang, t, choose, booking }} />}
      {!!active.length && <Offers {...{ offers: active, lang, t, price, choose, booking }} />}
      {showGallery && <Gallery images={gallery} {...{ lang, t }} />}
      {booking && <Appointment {...{ form, setForm, business, services, barbers, offers, active, hours, clock, policy, lang, locale, currency, rate: exchangeRate, price, t }} />}
      <Contact {...{ business, hours, settings, lang, locale, t }} />
    </main>
    <Footer {...{ business, settings, nav, lang, t }} />
  </div>;
}
