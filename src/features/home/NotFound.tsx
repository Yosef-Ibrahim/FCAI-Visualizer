import { Home } from 'lucide-react';
import { Link } from 'react-router';
import { useT } from '../../hooks/useT';

export default function NotFound() {
  const t = useT();

  return (
    <div className="mx-auto w-[min(100%,1480px)] p-[clamp(20px,3vw,40px)] max-[640px]:px-4 max-[640px]:py-[22px] flex min-h-[75vh] flex-col items-start justify-center">
      <span className="text-[10px] font-[850] tracking-[0.16em] text-link">{t('notFound.eyebrow')}</span>
      <h1 className="mt-3 mb-1.5 text-[clamp(30px,5vw,44px)] leading-[1.1] font-[850] tracking-[-0.02em] [font-family:var(--font-head)]">
        {t('notFound.title')}
      </h1>
      <p className="m-0 mb-[21px] text-[13px] text-muted-foreground">{t('notFound.body')}</p>
      <Link
        to="/"
        className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-primary px-3.5 text-[11px] font-[800] text-primary-foreground hover:bg-accent-hover dark:hover:bg-primary dark:hover:text-link"
      >
        <Home size={16} /> {t('notFound.backHome')}
      </Link>
    </div>
  );
}
