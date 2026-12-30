import type { Profile } from '../types';

interface HeroProps {
  profile: Profile | null;
}

const FALLBACK_FACTS = [
  { value: '6', label: 'featured projects & labs' },
  { value: 'QA Engineer', label: 'Navdev Technology' },
  { value: 'BSc (Hons)', label: 'Ethical Hacking & Cybersecurity' },
  { value: 'Kathmandu', label: 'Nepal' },
];

export function Hero({ profile }: HeroProps) {
  const facts = profile?.facts.length ? profile.facts : FALLBACK_FACTS;
  const role = profile?.role ?? 'QA Engineer | Cybersecurity Enthusiast | Security Researcher';
  const availability = profile?.availability ?? 'Open to opportunities';
  const location = profile?.location ?? 'Kathmandu, Nepal';
  const focus = profile?.focus ?? 'Cybersecurity & QA';

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero__intro">
          <p className="eyebrow hero__eyebrow">
            <span className="status-dot" aria-hidden="true" />
            {availability}
          </p>
          <h1 className="hero__title" id="hero-title">
            <span>Gaurav</span>
            <span className="hero__title-dot" aria-hidden="true">
              .
            </span>
          </h1>
        </div>

        <div className="hero__body">
          <div className="hero__copy">
            <p className="hero__lede">
              I&apos;m <strong>Gaurav Paudel</strong>, a QA Engineer and cybersecurity enthusiast in
              Kathmandu. I test software, study how systems can fail, and look for practical ways
              to make them more secure.
            </p>
            <div className="hero__actions">
              <a className="btn btn--solid" href="#contact">
                Get in touch
                <span className="btn__arrow" aria-hidden="true">
                  →
                </span>
              </a>
              <a className="btn" href="#work">
                View projects
                <span className="btn__arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
            </div>
          </div>

          <aside className="hero__card" aria-label="At a glance">
            <div className="hero__card-head">
              <span className="eyebrow">At a glance</span>
              <span className="status-dot" aria-hidden="true" />
            </div>
            <dl className="hero__meta">
              <div>
                <dt>Role</dt>
                <dd>{role}</dd>
              </div>
              <div>
                <dt>Focus</dt>
                <dd>{focus}</dd>
              </div>
              <div>
                <dt>Based</dt>
                <dd>{location}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{availability}</dd>
              </div>
            </dl>
          </aside>
        </div>

        <ul className="proof" aria-label="Quick facts">
          {facts.map((fact, index) => (
            <li key={`${fact.label}-${index}`}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
