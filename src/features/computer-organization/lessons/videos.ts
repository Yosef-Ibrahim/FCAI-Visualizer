// Maps a lesson step id (or `<lesson>:page`) to its explanation video.
// Every link comes from `videos.json`: a key per step with `youtube_id` and `t`
// seconds, so the URL is always `https://youtu.be/<id>?t=<t>`. A step with no
// entry has no button at all.

import videos from './videos.json';

export interface VideoLink {
  youtube_id: string;
  t: number;
}

const LINKS = videos as Record<string, VideoLink | undefined>;

/** URL for one entry, or null when the entry is missing or incomplete. */
export function videoUrl(entry: VideoLink | undefined): string | null {
  if (!entry) return null;
  const id = typeof entry.youtube_id === 'string' ? entry.youtube_id.trim() : '';
  const seconds = Number(entry.t);
  if (!id || !Number.isFinite(seconds) || seconds < 0) return null;
  return `https://youtu.be/${id}?t=${Math.round(seconds)}`;
}

/** URL for a step id or page key, or null when there is no entry. */
export function videoLinkFor(key: string): string | null {
  return videoUrl(LINKS[key]);
}

export const VIDEO_KEYS: readonly string[] = Object.keys(LINKS);
