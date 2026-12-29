import { useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { SectionTitle } from './Sections.jsx';
import { RequestPreview } from './Dialogs.jsx';
import { activeOffers, appointmentMessage, eligibleBarbers, validateRequest, whatsappUrl } from '../utils/appointment.js';
import { addDays, businessClock, dateLabel, intervalsFor, requestTimes, timeLabel } from '../utils/schedule.js';

export default function Appointment({ form, setForm, business, services, barbers, offers, active, hours, clock, policy, lang, locale, currency, rate, price, t }) {
  const [errors, setErrors] = useState({});
  const [draft, setDraft] = useState(null);
  const formRef = useRef(null);
  const service = services.find(({ id }) => id === form.serviceId);
  const offer = active.find(({ id }) => id === form.offerId);
  const eligible = eligibleBarbers(barbers, form.serviceId);
  const barber = eligible.length === 1 ? eligible[0] : eligible.find(({ id }) => id === form.barberId);
  const dates = Array.from({ length: policy.maxAdvanceDays + 1 }, (_, index) => addDays(clock.date, index))
    .filter((date) => intervalsFor(hours, date).length);
  const date = dates.includes(form.date) ? form.date : '';
  const times = requestTimes(hours, clock, date, service?.duration, policy);
  const time = times.includes(form.time) ? form.time : '';

  function change(event) {
    const { name, value } = event.target;
    setErrors({});
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === 'serviceId') {
        next.offerId = '';
        if (!eligibleBarbers(barbers, value).some(({ id }) => id === current.barberId)) next.barberId = '';
      }
      if (name === 'serviceId' || name === 'date') {
        const duration = services.find(({ id }) => id === next.serviceId)?.duration;
        if (!requestTimes(hours, clock, next.date, duration, policy).includes(next.time)) next.time = '';
      }
      return next;
    });
  }

  function submit(event) {
    event.preventDefault();
    const currentClock = businessClock(new Date(), business.timezone);
    const request = validateRequest(form, {
      services, barbers, offers: activeOffers(offers, services, currentClock.date), hours, clock: currentClock, policy,
    });
    setErrors(request.errors);
    const first = Object.keys(request.errors)[0];
    if (first) {
      formRef.current.elements.namedItem(first)?.focus();
      return;
    }
    const message = appointmentMessage(request, { business, lang, locale, t, currency, rate });
    setDraft({ message, url: whatsappUrl(business, message) });
  }

  const field = (name) => ({ id: 'field-' + name, name, onChange: change, 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? 'error-' + name : undefined });
  const error = (name) => errors[name] && <span className="field-error" id={'error-' + name} role="alert">{t[errors[name]]}</span>;

  return <section id="appointment" className="section appointment-section"><div className="shell">
    <div tabIndex={-1} id="appointment-heading"><SectionTitle eyebrow={t.reservation} title={t.request} /></div>
    <p className="appointment-note muted">{t.confirm}</p>
    <form className="appointment-form" ref={formRef} onSubmit={submit} noValidate data-reveal>
      <div className="form-grid">
        <label htmlFor="field-serviceId">{t.service}
          <select {...field('serviceId')} value={form.serviceId} required>
            <option value="">{t.selectService}</option>
            {services.map(({ id, name }) => <option key={id} value={id}>{name[lang]}</option>)}
          </select>{error('serviceId')}
        </label>
        {!!eligible.length && <label htmlFor="field-barberId">{t.barber}
          {eligible.length === 1 ? <input id="field-barberId" value={eligible[0].name[lang]} readOnly /> :
            <select {...field('barberId')} value={barber?.id ?? ''}><option value="">{t.noPreference}</option>
              {eligible.map(({ id, name }) => <option key={id} value={id}>{name[lang]}</option>)}
            </select>}{error('barberId')}
        </label>}
        <label htmlFor="field-date">{t.date}
          <select {...field('date')} value={date} required><option value="">{dates.length ? t.selectDate : t.noDates}</option>
            {dates.map((day) => <option key={day} value={day}>{dateLabel(day, locale)}</option>)}
          </select>{error('date')}
        </label>
        <label htmlFor="field-time">{t.time}
          <select {...field('time')} value={time} required disabled={!times.length}><option value="">{t.selectTime}</option>
            {times.map((slot) => <option key={slot} value={slot}>{timeLabel(slot, locale)}</option>)}
          </select>{date && service && !times.length && <span className="muted" role="status">{t.noTimes}</span>}{error('time')}
        </label>
        <label htmlFor="field-name">{t.name}
          <input {...field('name')} value={form.name} autoComplete="name" maxLength={80} required />{error('name')}
        </label>
        <label htmlFor="field-phone">{t.phone} <span className="muted">({t.optional})</span>
          <input {...field('phone')} type="tel" dir="ltr" value={form.phone} autoComplete="tel" maxLength={32} />{error('phone')}
        </label>
        <label className="span-form" htmlFor="field-notes">{t.notes} <span className="muted">({t.optional})</span>
          <textarea {...field('notes')} value={form.notes} rows={3} maxLength={500} />{error('notes')}
        </label>
      </div>
      {form.offerId && <div className="selected-offer"><p>{offer?.title[lang] ?? t.invalidOffer}</p>
        <button name="offerId" type="button" className="button secondary" onClick={() => {
          setErrors({}); setForm((current) => ({ ...current, offerId: '' }));
        }}>{t.clearOffer}</button>
      </div>}
      {service && <div className="summary">
        <h3>{t.summary}</h3><dl>
          <div><dt>{t.service}</dt><dd>{service.name[lang]}</dd></div>
          {offer && <div><dt>{t.offer}</dt><dd>{offer.title[lang]}</dd></div>}
          <div><dt>{t.price}</dt><dd><bdi>{price(offer?.priceCents ?? service.priceCents)}</bdi></dd></div>
          <div><dt>{t.duration}</dt><dd>{service.duration} {t.minutes}</dd></div>
          <div><dt>{t.barber}</dt><dd>{barber?.name[lang] ?? t.noPreference}</dd></div>
          {date && <div><dt>{t.date}</dt><dd>{dateLabel(date, locale)}</dd></div>}
          {time && <div><dt>{t.time}</dt><dd>{timeLabel(time, locale)} · {t.businessTime}</dd></div>}
        </dl>
      </div>}
      <button type="submit" className="button primary request-button"><MessageCircle size={17} aria-hidden="true" />{t.send}</button>
      {business.demo && <p className="muted form-demo">{t.demo}</p>}
    </form>
    {draft && <RequestPreview {...draft} demo={business.demo} t={t} close={() => setDraft(null)} />}
  </div></section>;
}
