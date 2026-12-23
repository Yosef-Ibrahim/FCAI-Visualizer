import { CirclePlay } from 'lucide-react';
import { useT } from '@/hooks/useT';
import { LESSON_VIDEO_LINK_CLASS } from './lessonStyles';
import { videoLinkFor } from './videos';

interface WatchExplanationProps {
  /** Step id (`cache-direct:step-07`) or `<lesson>:page` for the page link. */
  videoKey: string;
}

/** "Watch explanation" link built from videos.json; hidden when the key has no entry. */
export default function WatchExplanation({ videoKey }: WatchExplanationProps) {
  const t = useT('coLessons');
  const url = videoLinkFor(videoKey);
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      className={LESSON_VIDEO_LINK_CLASS}
      data-video-key={videoKey}
    >
      <CirclePlay className="size-4 shrink-0" aria-hidden="true" />
      <span>{t('watchExplanation')}</span>
    </a>
  );
}
