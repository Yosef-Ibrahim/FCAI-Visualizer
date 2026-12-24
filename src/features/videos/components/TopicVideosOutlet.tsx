import { useLocation } from 'react-router';
import { matchRoute } from '../../../app/routes';
import { videosForTopic } from '../../../../content/videos';
import TopicVideos from './TopicVideos';
import { VD_OUTLET_CLASS } from '../videosStyles';

/**
 * Renders the topic's video cards under the current topic page. It reads the
 * course/topic from the route table, so no page needs its own video wiring.
 */
export default function TopicVideosOutlet() {
  const location = useLocation();
  const { route } = matchRoute(location.pathname);
  const nav = route.nav;
  if (!nav || nav.heading || !nav.course || !nav.topic) return null;
  const videos = videosForTopic(nav.course, nav.topic);
  if (videos.length === 0) return null;

  return (
    <div className={VD_OUTLET_CLASS} data-topic={nav.topic}>
      <TopicVideos course={nav.course} topic={nav.topic} />
    </div>
  );
}
