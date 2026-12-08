import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Globe,
  Lightbulb,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { CONTACT_EMAIL, CREATORS, LIVE_URL, SOURCE_URL } from '../data/creators';
import { useT } from '../hooks/useT';

const ISSUES_URL = `${SOURCE_URL}/issues`;
const FEEDBACK_URL = `${SOURCE_URL}/issues/new?template=general_feedback.yml`;
const CONTRIBUTING_URL = `${SOURCE_URL}/blob/main/CONTRIBUTING.md`;

const CONTRIBUTION_CARDS = [
  { id: 'issues', icon: MessageSquare, href: ISSUES_URL },
  { id: 'feedback', icon: Lightbulb, href: FEEDBACK_URL },
  { id: 'pull', icon: BookOpen, href: CONTRIBUTING_URL },
];

// Each creator carries an accent token; the avatar derives its own tint and ink
// from it instead of naming five separate avatar classes.
const AVATAR_TONE = {
  accent: '[--person-accent:var(--accent)]',
  accent2: '[--person-accent:var(--accent2)]',
  accent3: '[--person-accent:var(--accent3)]',
  accent4: '[--person-accent:var(--accent4)]',
};

const AVATAR_CLASS = [
  'grid size-[52px] shrink-0 place-items-center rounded-[14px]',
  'font-mono text-base font-extrabold',
  'bg-[color-mix(in_srgb,var(--person-accent)_16%,var(--surface))]',
  'text-[var(--person-accent)]',
].join(' ');

const PERSON_LINK_CLASS = [
  'inline-flex min-h-8 items-center gap-1.5 rounded-[9px] border border-border bg-surface px-2.5',
  'text-xs font-bold text-text-muted',
  'transition-[border-color,background-color,color] duration-150 motion-reduce:transition-none',
  'hover:border-accent hover:bg-[color-mix(in_srgb,var(--accent)_9%,var(--surface))] hover:text-accent',
].join(' ');

const EYEBROW_CLASS = 'mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-accent';

const CARD_CLASS = 'flex min-w-0 flex-col rounded-[var(--radius)] border border-border bg-surface';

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
    <div className="min-h-full p-[clamp(20px,3vw,40px)] max-[640px]:px-4 max-[640px]:py-[22px] animate-in mx-auto flex w-full max-w-[1120px] flex-col gap-[clamp(22px,4vw,38px)] max-[640px]:gap-[22px]">
      <section
        className={[
          'rounded-[var(--radius-lg)] border border-border bg-surface',
          'p-[clamp(26px,4.5vw,52px)]',
          '[background-image:radial-gradient(circle_at_10%_0%,color-mix(in_srgb,var(--accent)_15%,transparent),transparent_55%)]',
        ].join(' ')}
        aria-labelledby="about-hero-title"
      >
        <p className={`m-0 ${EYEBROW_CLASS}`}>{t('about:eyebrow')}</p>
        <h1
          id="about-hero-title"
          className="m-0 font-display text-[clamp(30px,5vw,50px)] font-extrabold leading-[1.05] tracking-[-0.02em] text-foreground"
        >
          {t('about:title')}
        </h1>
        <p className="mt-3.5 mb-0 max-w-[62ch] text-[clamp(14px,1.6vw,16px)] leading-[1.65] text-text-muted">
          {t('about:tagline')}
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button asChild size="lg" className="text-primary-foreground">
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

      <section className="flex flex-col gap-4" aria-labelledby="about-team-title">
        <header>
          <p className={`m-0 ${EYEBROW_CLASS}`}>{t('about:team.eyebrow')}</p>
          <h2
            id="about-team-title"
            className="m-0 font-display text-[clamp(22px,3vw,30px)] font-extrabold leading-[1.2] text-foreground"
          >
            {t('about:team.title')}
          </h2>
          <p className="mt-2 mb-0 max-w-[64ch] text-sm leading-[1.6] text-text-muted">
            {t('about:team.subtitle')}
          </p>
        </header>

        <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
          {CREATORS.map((creator) => (
            <article key={creator.id} className={`${CARD_CLASS} gap-4 p-[18px] shadow-soft`}>
              <header className="flex items-center gap-3">
                <span
                  className={`${AVATAR_CLASS} ${AVATAR_TONE[creator.accent as keyof typeof AVATAR_TONE] ?? AVATAR_TONE.accent}`}
                  aria-hidden="true"
                >
                  {creator.initials}
                </span>
                <div className="min-w-0">
                  <h3 className="m-0 font-display text-[16px] font-[750] leading-[1.3] text-foreground">
                    {creator.name}
                  </h3>
                  <Badge variant="outline" className="mt-1">{t(creator.roleKey)}</Badge>
                </div>
              </header>

              <div className="mt-auto flex flex-wrap gap-1.5">
                {creator.linkedin && (
                  <a
                    className={PERSON_LINK_CLASS}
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
                    className={PERSON_LINK_CLASS}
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
                    className={PERSON_LINK_CLASS}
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

      <section className="flex flex-col gap-4" aria-labelledby="about-contribute-title">
        <header>
          <p className={`m-0 ${EYEBROW_CLASS}`}>{t('about:contribute.eyebrow')}</p>
          <h2
            id="about-contribute-title"
            className="m-0 font-display text-[clamp(22px,3vw,30px)] font-extrabold leading-[1.2] text-foreground"
          >
            {t('about:contribute.title')}
          </h2>
          <p className="mt-2 mb-0 max-w-[64ch] text-sm leading-[1.6] text-text-muted">
            {t('about:contribute.subtitle')}
          </p>
        </header>

        <div className="grid grid-cols-3 gap-3.5 max-[900px]:grid-cols-1">
          {CONTRIBUTION_CARDS.map(({ id, icon: Icon, href }) => (
            <article key={id} className={`${CARD_CLASS} gap-2.5 p-5`}>
              <span
                className="grid size-10 place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--accent)_13%,var(--surface))] text-accent"
                aria-hidden="true"
              >
                <Icon size={18} />
              </span>
              <h3 className="m-0 font-display text-[15px] font-[750] leading-[1.35] text-foreground">
                {t(`about:contribute.${id}Title`)}
              </h3>
              <p className="m-0 text-[13px] leading-[1.6] text-text-muted">
                {t(`about:contribute.${id}Body`)}
              </p>
              <a
                className="mt-auto inline-flex items-center gap-1.5 pt-1.5 text-[12.5px] font-[750] text-accent hover:underline hover:underline-offset-[3px]"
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

      <section
        className={[
          'flex flex-wrap items-center justify-between gap-[18px]',
          'rounded-[var(--radius-lg)] border border-border p-[clamp(20px,3vw,32px)]',
          'bg-[color-mix(in_srgb,var(--accent)_8%,var(--surface))]',
          'max-[640px]:flex-col max-[640px]:items-start',
        ].join(' ')}
        aria-labelledby="about-contact-title"
      >
        <div>
          <p className={`m-0 ${EYEBROW_CLASS}`}>{t('about:contact.eyebrow')}</p>
          <h2
            id="about-contact-title"
            className="m-0 font-display text-[clamp(20px,2.6vw,26px)] font-extrabold leading-[1.2] text-foreground"
          >
            {t('about:contact.title')}
          </h2>
          <p className="mt-2 mb-0 max-w-[60ch] text-sm leading-[1.6] text-text-muted">
            {t('about:contact.body')}
          </p>
        </div>
        <Button asChild size="lg" className="text-primary-foreground">
          <a href={`mailto:${CONTACT_EMAIL}`}>
            <Mail aria-hidden="true" />
            {t('about:contact.action')}
          </a>
        </Button>
      </section>

      <footer className="border-t border-border pt-1">
        <Link
          className="inline-flex items-center gap-1.5 py-2 text-[13px] font-[650] text-text-muted transition-colors duration-150 motion-reduce:transition-none hover:text-accent"
          to="/"
        >
          <ArrowLeft size={15} className="rtl-flip" aria-hidden="true" />
          {t('about:footer.backHome')}
        </Link>
      </footer>
    </div>
  );
}
