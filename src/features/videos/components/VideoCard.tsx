import { useState } from 'react';
import { Link } from 'react-router';
import { Clock3, ExternalLink, Play, Video } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import {
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
} from '../../../../content/videos';
import type { VideoEntry } from '../../../../content/videos';
import { formatDuration } from '../utils/filterVideos';
import {
  VD_ANCHOR_LINK_CLASS,
  VD_CARD_BODY_CLASS,
  VD_CARD_CLASS,
  VD_CARD_DESC_CLASS,
  VD_CARD_FOOT_CLASS,
  VD_CARD_META_ROW_CLASS,
  VD_CARD_TITLE_CLASS,
  VD_DURATION_BADGE_CLASS,
  VD_EXTERNAL_LINK_CLASS,
  VD_IFRAME_CLASS,
  VD_KIND_BADGE_CLASS,
  VD_LANG_BADGE_CLASS,
  VD_PLAY_CIRCLE_CLASS,
  VD_PLAY_OVERLAY_CLASS,
  VD_THUMB_BTN_CLASS,
  VD_THUMB_FALLBACK_CLASS,
  VD_THUMB_IMG_CLASS,
  VD_THUMB_WRAP_CLASS,
} from '../videosStyles';

export interface VideoCardProps {
  video: VideoEntry;
  headingLevel?: 'h2' | 'h3';
  /** Shows a link to the stable /videos#<youtubeId> anchor (topic cards). */
  showLibraryLink?: boolean;
}

export default function VideoCard({
  video,
  headingLevel = 'h3',
  showLibraryLink = false,
}: VideoCardProps) {
  const t = useT('videos');
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const Heading = headingLevel;
  const duration = formatDuration(video.durationSeconds);

  return (
    <article className={VD_CARD_CLASS} id={video.youtubeId} aria-labelledby={`video-title-${video.id}`}>
      <div className={VD_THUMB_WRAP_CLASS}>
        {playing ? (
          <iframe
            className={VD_IFRAME_CLASS}
            src={youtubeEmbedUrl(video.youtubeId)}
            title={video.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <>
            <button
              type="button"
              className={VD_THUMB_BTN_CLASS}
              aria-label={t('card.play', { title: video.title })}
              onClick={() => setPlaying(true)}
            >
              {thumbFailed ? (
                <span className={VD_THUMB_FALLBACK_CLASS} aria-hidden="true">
                  <Video size={30} />
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em]">YouTube</span>
                </span>
              ) : (
                <img
                  className={VD_THUMB_IMG_CLASS}
                  src={youtubeThumbnailUrl(video.youtubeId)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  onError={() => setThumbFailed(true)}
                />
              )}
              <span className={VD_PLAY_OVERLAY_CLASS} aria-hidden="true">
                <span className={VD_PLAY_CIRCLE_CLASS}>
                  <Play size={22} fill="currentColor" />
                </span>
              </span>
            </button>
            <div className={VD_DURATION_BADGE_CLASS} aria-hidden="true">
              <span className="inline-flex items-center gap-1">
                <Clock3 size={11} /> {duration}
              </span>
            </div>
          </>
        )}
      </div>

      <div className={VD_CARD_BODY_CLASS}>
        <div className={VD_CARD_META_ROW_CLASS}>
          <span className={VD_KIND_BADGE_CLASS}>{t(`kind.${video.kind}`)}</span>
          <span className={VD_LANG_BADGE_CLASS}>{video.lang}</span>
          <span className="ms-auto inline-flex items-center gap-1 text-[11px] font-semibold leading-[normal] text-text-muted">
            <Clock3 size={12} aria-hidden="true" />
            <span className="sr-only">{t('card.duration', { duration })}</span>
            <span aria-hidden="true">{duration}</span>
          </span>
        </div>

        <Heading className={VD_CARD_TITLE_CLASS} id={`video-title-${video.id}`}>
          {video.title}
        </Heading>
        <p className={VD_CARD_DESC_CLASS}>{video.description}</p>

        <div className={VD_CARD_FOOT_CLASS}>
          <a
            className={VD_EXTERNAL_LINK_CLASS}
            href={youtubeWatchUrl(video.youtubeId)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('card.watchOnYoutube')}
            <ExternalLink size={13} aria-hidden="true" />
          </a>
          {showLibraryLink && (
            <Link className={VD_ANCHOR_LINK_CLASS} to={`/videos#${video.youtubeId}`}>
              {t('card.openVideo')}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
