import { useEffect, useState } from 'react';
import { ArrowUpRight, Instagram, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { timeLabel } from '../utils/schedule.js';
import { whatsappUrl } from '../utils/appointment.js';

function Wordmark({ business, lang }) {
  return <a href="#home" className="wordmark"><strong>{business.wordmark[lang]}</strong><small>{business.signature[lang]}</small></a>;
}

export function Header({ business, nav, lang, setLang, currency, setCurrency, settings, booking, t }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Compacts the header once the visitor scrolls past the top of the page.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <header className={'site-header' + (scrolled ? ' is-scrolled' : '')} onKeyDown={(event) => {
    if (event.key === 'Escape' && menu) { setMenu(false); document.getElementById('menu-toggle').focus(); }
  }}>
    <div className="shell header-row">
      <Wordmark business={business} lang={lang} />
      <nav id="main-navigation" className={'site-nav' + (menu ? ' expanded' : '')} aria-label={t.menu}>
        {nav.map((id) => <a key={id} href={'#' + id} onClick={() => setMenu(false)}>{t[id]}</a>)}
      </nav>
      <div className="header-actions">
        {settings.features.language && <select aria-label={t.language} value={lang} onChange={(event) => setLang(event.target.value)}>
          <option value="en">EN</option><option value="ar">AR</option>
        </select>}
        {settings.features.currency && <select aria-label={t.currency} value={currency} onChange={(event) => setCurrency(event.target.value)}>
          <option>USD</option><option>LBP</option>
        </select>}
        {booking && <a className="button primary header-book" href="#appointment">{t.book}</a>}
        <button type="button" id="menu-toggle" className="icon-button menu-toggle" aria-label={menu ? t.close : t.menu}
          aria-expanded={menu} aria-controls="main-navigation" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header>;
}

function contactLinks(business, features, t) {
  if (business.demo) return [];
  const { phone, maps, instagram } = business.contact;
  return [
    [features.phone && phone && 'tel:+' + phone, t.call, Phone],
    [features.whatsapp && whatsappUrl(business), t.chat, MessageCircle],
    [features.instagram && instagram, t.instagram, Instagram],
    [features.maps && maps, t.maps, MapPin],
  ].filter(([url]) => url);
}

export function Contact({ business, hours, settings, lang, locale, t }) {
  const dayName = (day) => new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + day)));
  const days = [];
  for (const index of [1, 2, 3, 4, 5, 6, 0]) {
    const value = hours.weekly[index].map(({ opens, closes }) => timeLabel(opens, locale) + ' – ' + timeLabel(closes, locale)).join(' / ') || t.closedDay;
    const previous = days.at(-1);
    if (previous?.value === value) previous.end = index;
    else days.push({ start: index, end: index, value });
  }
  const links = contactLinks(business, settings.features, t);
  return <section id="contact" className="section contact-section">
    <div className="shell contact-grid">
      <div data-reveal><p className="eyebrow">{t.visit}</p><h2>{business.name[lang]}</h2><p className="muted">{business.address[lang]}</p>
        <h3>{t.hours}</h3>
        <ul className="hours">{days.map(({ start, end, value }) => <li key={start}>
          {dayName(start)}{start !== end && ' – ' + dayName(end)}: <bdi>{value}</bdi>
        </li>)}</ul>
        {!!links.length && <div className="contact-actions">{links.map(([url, label, _Icon]) =>
          <a className="button secondary" key={label} href={url}><_Icon size={16} aria-hidden="true" />{label}</a>)}</div>}
        {business.demo && <p className="muted demo-note">{t.contactHint}</p>}
      </div>
      {business.storefront && <div className="storefront-frame" data-reveal><img className="storefront" src={business.storefront.image} alt={business.storefront.alt[lang]} loading="lazy" /></div>}
    </div>
  </section>;
}

export function Footer({ business, settings, nav, lang, t }) {
  return <footer className="footer">
    <div className="shell">
      <div className="footer-grid">
        <div><Wordmark business={business} lang={lang} /><p>{business.description[lang]}</p></div>
        <nav aria-label={t.menu}>{nav.filter((id) => id !== 'home').map((id) => <a key={id} href={'#' + id}>{t[id]}</a>)}</nav>
        <div><p>{business.address[lang]}</p>{contactLinks(business, settings.features, t).map(([url, label]) =>
          <a key={label} href={url}>{label} <ArrowUpRight size={14} aria-hidden="true" /></a>)}</div>
      </div>
      <p className="copyright">© {new Date().getFullYear()} {business.name[lang]} · {t.concept}</p>
    </div>
  </footer>;
}
