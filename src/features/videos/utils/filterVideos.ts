import { compareNewestFirst } from '../../../../content/videos';
import type { VideoEntry } from '../../../../content/videos';

export const ALL_COURSES = 'all';

export interface VideoFilter {
  query?: string;
  course?: string;
}

/** Filter by course and by a case-insensitive match on the title or topic slug. */
export function filterVideos(videos: readonly VideoEntry[], filter: VideoFilter): VideoEntry[] {
  const needle = (filter.query ?? '').trim().toLowerCase();
  const course = filter.course && filter.course !== ALL_COURSES ? filter.course : null;
  return videos.filter((video) => {
    if (course && video.course !== course) return false;
    if (!needle) return true;
    return video.title.toLowerCase().includes(needle)
      || video.topic.toLowerCase().includes(needle);
  });
}

export interface VideoGroup {
  course: string;
  videos: VideoEntry[];
}

/**
 * Group videos by course in the given course order (unknown ids go last).
 * Inside a group the newest video comes first.
 */
export function groupVideosByCourse(
  videos: readonly VideoEntry[],
  courseOrder: readonly string[] = [],
): VideoGroup[] {
  const buckets = new Map<string, VideoEntry[]>();
  for (const video of videos) {
    const bucket = buckets.get(video.course);
    if (bucket) bucket.push(video);
    else buckets.set(video.course, [video]);
  }
  const rank = (course: string): number => {
    const index = courseOrder.indexOf(course);
    return index === -1 ? courseOrder.length : index;
  };
  return Array.from(buckets.entries())
    .sort(([left], [right]) => {
      const diff = rank(left) - rank(right);
      return diff !== 0 ? diff : left.localeCompare(right);
    })
    .map(([course, entries]) => ({
      course,
      videos: entries.slice().sort(compareNewestFirst),
    }));
}

/** Plain m:ss (or h:mm:ss) clock string for a video duration. */
export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (value: number): string => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}

/** Every course id that currently has at least one video, in data order. */
export function coursesWithVideos(videos: readonly VideoEntry[]): string[] {
  const seen: string[] = [];
  for (const video of videos) {
    if (!seen.includes(video.course)) seen.push(video.course);
  }
  return seen;
}
