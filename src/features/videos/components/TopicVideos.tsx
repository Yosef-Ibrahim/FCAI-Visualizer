import { Link } from 'react-router';
import { ExternalLink, Video } from 'lucide-react';
import { useT } from '../../../hooks/useT';
import { videosForTopic, YOUTUBE_CHANNEL_URL } from '../../../../content/videos';
import VideoCard from './VideoCard';
import {
  VD_TOPIC_ACTIONS_CLASS,
  VD_TOPIC_ALL_CLASS,
  VD_TOPIC_GRID_CLASS,
  VD_TOPIC_HEAD_CLASS,
  VD_TOPIC_SECTION_CLASS,
  VD_TOPIC_SINGLE_CLASS,
  VD_TOPIC_TITLE_CLASS,
  vdChannelLinkClass,
} from '../videosStyles';

export interface TopicVideosProps {
  course?: string;
  topic?: string;
}

/**
 * Video cards for one topic page. Renders nothing when no video exists for
 * the course/topic pair: no placeholder, no empty state.
 */
export default function TopicVideos({ course, topic }: TopicVideosProps) {
  const t = useT('videos');
  const videos = videosForTopic(course, topic);
  if (videos.length === 0) return null;

  return (
    <section
      className={VD_TOPIC_SECTION_CLASS}
      aria-labelledby="topic-videos-title"
      data-testid="topic-videos"
    >
      <div className={VD_TOPIC_HEAD_CLASS}>
        <h2 className={VD_TOPIC_TITLE_CLASS} id="topic-videos-title">
          {t('topic.heading')}
        </h2>
        <div className={VD_TOPIC_ACTIONS_CLASS}>
          <a
            className={vdChannelLinkClass(true)}
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Video size={14} aria-hidden="true" />
            {t('channelLink')}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <Link className={VD_TOPIC_ALL_CLASS} to="/videos">
            {t('topic.allVideos')}
          </Link>
        </div>
      </div>
      <div className={videos.length > 1 ? VD_TOPIC_GRID_CLASS : VD_TOPIC_SINGLE_CLASS}>
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} headingLevel="h3" showLibraryLink />
        ))}
      </div>
    </section>
  );
}
