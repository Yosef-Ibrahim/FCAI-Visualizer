import { Link } from 'react-router';
import { useT } from '../../../hooks/useT';
import { videosForTopic } from '../../../../content/videos';
import VideoCard from './VideoCard';
import {
  VD_TOPIC_ALL_CLASS,
  VD_TOPIC_GRID_CLASS,
  VD_TOPIC_HEAD_CLASS,
  VD_TOPIC_SECTION_CLASS,
  VD_TOPIC_SINGLE_CLASS,
  VD_TOPIC_TITLE_CLASS,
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
        <Link className={VD_TOPIC_ALL_CLASS} to="/videos">
          {t('topic.allVideos')}
        </Link>
      </div>
      <div className={videos.length > 1 ? VD_TOPIC_GRID_CLASS : VD_TOPIC_SINGLE_CLASS}>
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} headingLevel="h3" showLibraryLink />
        ))}
      </div>
    </section>
  );
}
