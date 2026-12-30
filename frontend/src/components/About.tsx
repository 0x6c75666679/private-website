import type { Profile } from '../types';

interface AboutProps {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function About({ profile, loading, error, onRetry }: AboutProps) {
  const availability = profile?.availability ?? 'Open to opportunities';
  const location = profile?.location ?? 'Kathmandu, Nepal';

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="section-intro">
          <div>
            <p className="eyebrow">About &amp; skills</p>
            <h2 id="about-title">Security-minded. Quality-focused.</h2>
          </div>
          <p className="section-intro__lede">
            I test software, study how systems fail, and keep learning through hands-on security
            work.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-copy">
            <p>
              Hi, I&apos;m <strong>Gaurav Paudel</strong>, a cybersecurity-focused IT professional
              and QA Engineer based in Kathmandu. I have an academic background in Ethical Hacking
              and Cybersecurity, and I enjoy understanding how systems work, identifying security
              weaknesses and investigating technical problems.
            </p>
            <p>
              I work as a QA Engineer at <strong>Navdev Technology</strong>. I test applications,
              run functional and regression checks, reproduce and document defects, validate
              features and user workflows, and work with developers to investigate issues and verify
              fixes.
            </p>
            <p>
              I studied <strong>BSc (Hons) Ethical Hacking and Cybersecurity</strong> at
              Softwarica College of IT &amp; E-Commerce. My relevant academic areas include digital
              forensics, network security, ethical hacking, security management, legal and ethical
              foundations of cybersecurity, and computer networking.
            </p>
            <p>
              My interests include penetration testing, security operations, vulnerability
              research, digital forensics, malware analysis and application security. I keep
              improving my skills through hands-on labs, personal projects, research and practical
              experimentation, with a current focus on SOC analysis, security research, penetration
              testing and software quality assurance.
            </p>

            <p className="about-sign">
              <span className="status-dot" aria-hidden="true" />
              <span>
                <strong>{availability}</strong> · {location}
              </span>
            </p>

            <a className="text-link" href="#contact">
              Have a question or role in mind? Let&apos;s talk
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="skills-wrap" aria-busy={loading}>
            {loading && <SkillsSkeleton />}

            {!loading && error && (
              <div className="skills-error">
                <p className="eyebrow">Skills</p>
                <p>Skills could not load right now.</p>
                <button type="button" className="text-link text-link--button" onClick={onRetry}>
                  Try again
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            )}

            {!loading && !error && profile && (
              <div className="skills">
                {profile.skills.map((group, index) => {
                  const headingId = `skill-group-${index}`;

                  return (
                    <section className="skill-group" key={group.title} aria-labelledby={headingId}>
                      <div className="skill-group__title">
                        <span className="skill-group__num" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <h3 id={headingId}>{group.title}</h3>
                      </div>
                      <ul className="skill-tags">
                        {group.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function SkillsSkeleton() {
  return (
    <div className="skills skills--skeleton" aria-hidden="true">
      {[0, 1, 2, 3].map((row) => (
        <div className="skill-group" key={row}>
          <div className="skeleton skeleton--skill-title" />
          <div className="skeleton-tags">
            <span className="skeleton skeleton--pill" />
            <span className="skeleton skeleton--pill skeleton--pill-wide" />
            <span className="skeleton skeleton--pill" />
            <span className="skeleton skeleton--pill skeleton--pill-wide" />
          </div>
        </div>
      ))}
    </div>
  );
}
