import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { ExternalLink, Search, Video } from 'lucide-react';
import { useT } from '../../hooks/useT';
import { COURSES } from '../../data/courses';
import { allVideosNewestFirst, YOUTUBE_CHANNEL_URL } from '../../../content/videos';
import VideoCard from './components/VideoCard';
import {
  ALL_COURSES,
  coursesWithVideos,
  filterVideos,
  groupVideosByCourse,
} from './utils/filterVideos';
import {
  VD_DESC_CLASS,
  VD_EYEBROW_CLASS,
  VD_EMPTY_CLASS,
  VD_FIELD_CLASS,
  VD_FILTERS_CLASS,
  VD_GRID_CLASS,
  VD_GROUP_CLASS,
  VD_GROUP_COUNT_CLASS,
  VD_GROUP_HEAD_CLASS,
  VD_GROUPS_CLASS,
  VD_GROUP_TITLE_CLASS,
  VD_HEADER_CLASS,
  VD_INPUT_CLASS,
  VD_LABEL_CLASS,
  VD_PAGE_CLASS,
  VD_SELECT_CLASS,
  VD_SELECT_FIELD_CLASS,
  VD_TITLE_CLASS,
  vdChannelLinkClass,
} from './videosStyles';

const COURSE_ORDER = COURSES.map((course) => course.id);

export default function VideosPage() {
  const t = useT('videos');
  const tc = useT();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [course, setCourse] = useState(ALL_COURSES);

  const all = useMemo(() => allVideosNewestFirst(), []);
  const courseChoices = useMemo(() => {
    const ids = coursesWithVideos(all);
    return [...COURSE_ORDER.filter((id) => ids.includes(id)), ...ids.filter((id) => !COURSE_ORDER.includes(id))];
  }, [all]);

  const filtered = useMemo(
    () => filterVideos(all, { query, course }),
    [all, query, course],
  );
  const groups = useMemo(
    () => groupVideosByCourse(filtered, COURSE_ORDER),
    [filtered],
  );

  // Scroll to /videos#<youtubeId> after the lazy page mounts.
  useEffect(() => {
    if (!location.hash) return undefined;
    const id = decodeURIComponent(location.hash.slice(1));
    const scroll = () => document.getElementById(id)?.scrollIntoView({ block: 'start' });
    const frame = window.requestAnimationFrame(scroll);
    // Fonts and thumbnails can finish after the first frame; scroll again so
    // the anchored video stays at the top of the viewport.
    const timer = window.setTimeout(scroll, 350);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [location.hash]);

  const courseLabel = (courseId: string): string => {
    const key = `catalog:course.${courseId}.title`;
    const label = tc(key);
    return label === key ? courseId : label;
  };

  return (
    <div className={VD_PAGE_CLASS}>
      <header className={VD_HEADER_CLASS}>
        <div>
          <span className={VD_EYEBROW_CLASS}>{t('page.eyebrow')}</span>
          <h1 className={VD_TITLE_CLASS}>{t('page.title')}</h1>
          <p className={VD_DESC_CLASS}>{t('page.description')}</p>
        </div>
        <a
          className={vdChannelLinkClass()}
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Video size={15} aria-hidden="true" />
          {t('channelLink')}
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </header>

      <div className={VD_FILTERS_CLASS}>
        <label className={VD_FIELD_CLASS} htmlFor="video-search">
          <span className={VD_LABEL_CLASS}>{t('page.searchLabel')}</span>
          <span className="relative block">
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-3 my-auto text-text-subtle"
            />
            <input
              id="video-search"
              className={`${VD_INPUT_CLASS} ps-9`}
              type="search"
              value={query}
              placeholder={t('page.searchPlaceholder')}
              onChange={(event) => setQuery(event.target.value)}
            />
          </span>
        </label>
        <label className={VD_SELECT_FIELD_CLASS} htmlFor="video-course">
          <span className={VD_LABEL_CLASS}>{t('page.courseLabel')}</span>
          <select
            id="video-course"
            className={VD_SELECT_CLASS}
            value={course}
            onChange={(event) => setCourse(event.target.value)}
          >
            <option value={ALL_COURSES}>{t('page.allCourses')}</option>
            {courseChoices.map((courseId) => (
              <option key={courseId} value={courseId}>{courseLabel(courseId)}</option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className={VD_EMPTY_CLASS} role="status">{t('page.empty')}</p>
      ) : (
        <div className={VD_GROUPS_CLASS}>
          {groups.map((group) => (
            <section className={VD_GROUP_CLASS} key={group.course} aria-labelledby={`videos-${group.course}`}>
              <div className={VD_GROUP_HEAD_CLASS}>
                <h2 className={VD_GROUP_TITLE_CLASS} id={`videos-${group.course}`}>
                  {courseLabel(group.course)}
                </h2>
                <span className={VD_GROUP_COUNT_CLASS}>
                  {t('page.results', { count: group.videos.length })}
                </span>
              </div>
              <div className={VD_GRID_CLASS}>
                {group.videos.map((video) => (
                  <VideoCard key={video.id} video={video} headingLevel="h3" />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
