import { ArrowUpRight, Scissors } from 'lucide-react';

export function SectionTitle({ eyebrow, title }) {
  return <div className="section-title" data-reveal><p className="eyebrow"><Scissors size={13} aria-hidden="true" />{eyebrow}</p><h2>{title}</h2></div>;
}

export function Services({ services, lang, t, price, choose, booking }) {
  return <section className="section" id="services"><div className="shell">
    <SectionTitle eyebrow={t.serviceEyebrow} title={t.serviceTitle} />
    <ul className="service-list">{services.map((service, index) => <li key={service.id} data-reveal style={{ '--i': index }}>
      <div className={booking ? "service-row service-row-action" : "service-row"}>
        {service.image && <img src={service.image} alt="" loading="lazy" />}
        <h3>{booking ? <button type="button" onClick={() => choose({ serviceId: service.id })}>{service.name[lang]}<ArrowUpRight size={15} aria-hidden="true" /></button> : service.name[lang]}
          {service.category && <small>{service.category[lang]}</small>}</h3>
        <p className="service-price"><bdi>{price(service.priceCents)}</bdi><span>{service.duration} {t.minutes}</span></p>
        <p className="muted service-description">{service.description[lang]}</p>
      </div>
    </li>)}</ul>
  </div></section>;
}

export function Barbers({ barbers, lang, t, choose, booking }) {
  return <section className="section raised" id="barbers"><div className="shell">
    <SectionTitle eyebrow={t.barberEyebrow} title={t.barberTitle} />
    <div className="profile-grid" data-count={barbers.length}>{barbers.map((barber, index) => <article className="profile" key={barber.id} data-reveal style={{ '--i': index }}>
      <div className="profile-photo"><img src={barber.portrait} alt={barber.name[lang]} loading="lazy" /></div>
      <h3>{barber.name[lang]}</h3><p className="profile-role">{barber.role[lang]}</p>
      <p className="muted">{barber.description[lang]}</p>
      {barber.years != null && <p className="muted">{t.experience.replace('{years}', barber.years)}</p>}
      {!!barber.specialties?.length && <p className="muted">{barber.specialties.map((item) => item[lang]).join(' · ')}</p>}
      {booking && <div className="profile-action"><button type="button" className="button primary" onClick={() => choose({ barberId: barber.id })}>
        {t.withBarber.replace('{name}', barber.name[lang])}</button></div>}
    </article>)}</div>
  </div></section>;
}

export function Offers({ offers, lang, t, price, choose, booking }) {
  return <section className="section offer-section" id="offers" aria-label={t.offers}><div className="shell offer-grid" data-count={offers.length}>
    {offers.map((offer, index) => <article className="offer-card" key={offer.id} data-reveal style={{ '--i': index }}>
      {offer.image && <img src={offer.image} alt="" loading="lazy" />}
      <p className="eyebrow">{t.offerEyebrow}</p><h2>{offer.title[lang]}</h2>
      <p className="offer-price"><strong><bdi>{price(offer.priceCents)}</bdi></strong>
        {offer.comparisonPriceCents != null && <del><bdi>{price(offer.comparisonPriceCents)}</bdi></del>}
        <span>{offer.duration} {t.minutes}</span></p>
      <p className="muted">{offer.description[lang]}</p>
      {booking && <button type="button" className="button primary" onClick={() => choose({ offerId: offer.id, serviceId: offer.serviceId })}>{t.claim}</button>}
    </article>)}
  </div></section>;
}
