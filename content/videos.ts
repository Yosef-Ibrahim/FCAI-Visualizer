// Single source of truth for every video shown on the site.
// To publish a new video, add one entry to VIDEOS. Nothing else needs a change:
// topic pages, the /videos page, search and page metadata all read this file.

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/channel/UCDhWRfUFLfY9nmA4A4ND45A';

export const VIDEO_KINDS = Object.freeze(['explanation', 'walkthrough'] as const);
export type VideoKind = (typeof VIDEO_KINDS)[number];

export const VIDEO_LANGS = Object.freeze(['en', 'ar'] as const);
export type VideoLang = (typeof VIDEO_LANGS)[number];

export interface VideoEntry {
  /** Stable slug used as the React key and in /videos#<youtubeId> links. */
  id: string;
  youtubeId: string;
  title: string;
  /** Course slug from src/data/courses.ts. */
  course: string;
  /** Topic page slug from src/data/courses.ts. */
  topic: string;
  kind: VideoKind;
  durationSeconds: number;
  lang: VideoLang;
  /** ISO date (YYYY-MM-DD); newer dates sort first. */
  publishedAt: string;
  description: string;
}

export const VIDEOS: readonly VideoEntry[] = Object.freeze([
  {
    id: 'interval-tree-explained',
    youtubeId: 'CYFydlddYz4',
    title: 'Interval Trees Explained: Find Every Overlap in O(log n)',
    course: 'advanced-data-structure',
    topic: 'interval-tree',
    kind: 'explanation',
    durationSeconds: 1181,
    lang: 'en',
    publishedAt: '2026-12-24',
    description: 'How an interval tree stores maximum endpoints so an overlap query can skip whole subtrees.',
  },
  {
    id: 'interval-tree-walkthrough',
    youtubeId: 'huhlmHUf2wc',
    title: 'Interval Tree Visualizer: Build the Tree, Run the Search',
    course: 'advanced-data-structure',
    topic: 'interval-tree',
    kind: 'walkthrough',
    durationSeconds: 638,
    lang: 'en',
    publishedAt: '2026-12-24',
    description: 'A tour of the interval tree visualizer on the site: build the tree, insert intervals and run an overlap search step by step.',
  },
]);

/** Watch page for a video. */
export function youtubeWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

/** Privacy-friendly embed URL, loaded only after the user presses play. */
export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`;
}

/** Thumbnail image. hqdefault exists for every public video; mqdefault is the smallest fallback. */
export function youtubeThumbnailUrl(youtubeId: string, quality: 'hq' | 'mq' = 'hq'): string {
  return quality === 'mq'
    ? `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`
    : `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

/** Explanation first, then walkthrough; newest first inside each kind. */
export function sortTopicVideos(videos: readonly VideoEntry[]): VideoEntry[] {
  return videos.slice().sort((left, right) => {
    const kindOrder = VIDEO_KINDS.indexOf(left.kind) - VIDEO_KINDS.indexOf(right.kind);
    if (kindOrder !== 0) return kindOrder;
    return right.publishedAt.localeCompare(left.publishedAt);
  });
}

/** Videos for one topic page, ordered explanation first, then newest. */
export function videosForTopic(course: string | undefined, topic: string | undefined): readonly VideoEntry[] {
  if (!course || !topic) return [];
  return sortTopicVideos(VIDEOS.filter((video) => video.course === course && video.topic === topic));
}

/** Videos for one course, newest first. */
export function videosForCourse(course: string | undefined): readonly VideoEntry[] {
  if (!course) return [];
  return VIDEOS
    .filter((video) => video.course === course)
    .slice()
    .sort(compareNewestFirst);
}

export function compareNewestFirst(left: VideoEntry, right: VideoEntry): number {
  const byDate = right.publishedAt.localeCompare(left.publishedAt);
  if (byDate !== 0) return byDate;
  return left.id.localeCompare(right.id);
}

/** Every video, newest first. */
export function allVideosNewestFirst(): readonly VideoEntry[] {
  return VIDEOS.slice().sort(compareNewestFirst);
}
