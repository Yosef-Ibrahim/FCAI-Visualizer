import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Globe,
  Lightbulb,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { CONTACT_EMAIL, CREATORS, LIVE_URL, SOURCE_URL } from '../data/creators';
import { useT } from '../hooks/useT';
import '../styles/About.css';

const ISSUES_URL = `${SOURCE_URL}/issues`;
const FEEDBACK_URL = `${SOURCE_URL}/issues/new?template=general_feedback.yml`;
const CONTRIBUTING_URL = `${SOURCE_URL}/blob/main/CONTRIBUTING.md`;

const CONTRIBUTION_CARDS = [
  { id: 'issues', icon: MessageSquare, href: ISSUES_URL },
  { id: 'feedback', icon: Lightbulb, href: FEEDBACK_URL },
  { id: 'pull', icon: BookOpen, href: CONTRIBUTING_URL },
];

function LinkedinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.34 18.52H5.67v-8.5h2.67v8.5ZM7 8.86a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1Zm11.33 9.66h-2.66v-4.14c0-.99-.02-2.26-1.38-2.26-1.38 0-1.59 1.08-1.59 2.19v4.21h-2.67v-8.5h2.56v1.16h.04c.36-.67 1.23-1.38 2.53-1.38 2.7 0 3.2 1.78 3.2 4.09v4.63Z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.52 11.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export default function About() {
  const t = useT();

  return (
    <div className="about-page page animate-in">
      <section className="about-hero" aria-labelledby="about-hero-title">
        <p className="about-eyebrow">{t('about:eyebrow')}</p>
        <h1 id="about-hero-title" className="about-title">{t('about:title')}</h1>
        <p className="about-tagline">{t('about:tagline')}</p>
        <div className="about-hero-actions">
          <Button asChild size="lg" className="about-btn-primary">
            <a href={LIVE_URL} target="_blank" rel="noopener noreferrer">
              <Globe aria-hidden="true" />
              {t('about:liveSite')}
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">
              <GithubIcon />
              {t('about:repository')}
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>

      <section className="about-section" aria-labelledby="about-team-title">
        <header className="about-section-head">
          <p className="about-eyebrow">{t('about:team.eyebrow')}</p>
          <h2 id="about-team-title">{t('about:team.title')}</h2>
          <p className="about-section-sub">{t('about:team.subtitle')}</p>
        </header>

        <div className="about-team-grid">
          {CREATORS.map((creator) => (
            <article key={creator.id} className="about-person">
              <header className="about-person-head">
                <span
                  className={`about-avatar about-avatar--${creator.accent}`}
                  aria-hidden="true"
                >
                  {creator.initials}
                </span>
                <div className="about-person-copy">
                  <h3>{creator.name}</h3>
                  <Badge variant="outline" className="about-role">{t(creator.roleKey)}</Badge>
                </div>
              </header>

              <div className="about-person-links">
                {creator.linkedin && (
                  <a
                    className="about-person-link"
                    href={creator.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('about:team.linkedinLabel', { name: creator.name })}
                  >
                    <LinkedinIcon />
                    <span>{t('about:team.linkedin')}</span>
                  </a>
                )}
                {creator.github && (
                  <a
                    className="about-person-link"
                    href={creator.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('about:team.githubLabel', { name: creator.name })}
                  >
                    <GithubIcon />
                    <span>{t('about:team.github')}</span>
                  </a>
                )}
                {creator.email && (
                  <a
                    className="about-person-link"
                    href={`mailto:${creator.email}`}
                    aria-label={t('about:team.emailLabel', { name: creator.name })}
                  >
                    <Mail size={13} aria-hidden="true" />
                    <span>{t('about:team.email')}</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section" aria-labelledby="about-contribute-title">
        <header className="about-section-head">
          <p className="about-eyebrow">{t('about:contribute.eyebrow')}</p>
          <h2 id="about-contribute-title">{t('about:contribute.title')}</h2>
          <p className="about-section-sub">{t('about:contribute.subtitle')}</p>
        </header>

        <div className="about-contribute-grid">
          {CONTRIBUTION_CARDS.map(({ id, icon: Icon, href }) => (
            <article key={id} className="about-contribute-card">
              <span className="about-contribute-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <h3>{t(`about:contribute.${id}Title`)}</h3>
              <p>{t(`about:contribute.${id}Body`)}</p>
              <a
                className="about-contribute-action"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(`about:contribute.${id}Action`)}
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="about-contact" aria-labelledby="about-contact-title">
        <div className="about-contact-copy">
          <p className="about-eyebrow">{t('about:contact.eyebrow')}</p>
          <h2 id="about-contact-title">{t('about:contact.title')}</h2>
          <p>{t('about:contact.body')}</p>
        </div>
        <Button asChild size="lg" className="about-btn-primary">
          <a href={`mailto:${CONTACT_EMAIL}`}>
            <Mail aria-hidden="true" />
            {t('about:contact.action')}
          </a>
        </Button>
      </section>

      <footer className="about-footer">
        <Link className="about-back-link" to="/">
          <ArrowLeft size={15} className="rtl-flip" aria-hidden="true" />
          {t('about:footer.backHome')}
        </Link>
      </footer>
    </div>
  );
}
