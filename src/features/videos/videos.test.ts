import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  VIDEOS,
  VIDEO_KINDS,
  VIDEO_LANGS,
  YOUTUBE_CHANNEL_URL,
  allVideosNewestFirst,
  compareNewestFirst,
  sortTopicVideos,
  videosForCourse,
  videosForTopic,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
} from '../../../content/videos';
import type { VideoEntry } from '../../../content/videos';
import {
  ALL_COURSES,
  coursesWithVideos,
  filterVideos,
  formatDuration,
  groupVideosByCourse,
} from './utils/filterVideos';

const sample: VideoEntry[] = [
  {
    id: 'a',
    youtubeId: 'videoA',
    title: 'Segment Tree Basics',
    course: 'advanced-data-structure',
    topic: 'segment-tree',
    kind: 'explanation',
    durationSeconds: 90,
    lang: 'en',
    publishedAt: '2026-01-01',
    description: 'A',
  },
  {
    id: 'b',
    youtubeId: 'videoB',
    title: 'Segment Tree Walkthrough',
    course: 'advanced-data-structure',
    topic: 'segment-tree',
    kind: 'walkthrough',
    durationSeconds: 3660,
    lang: 'en',
    publishedAt: '2026-03-01',
    description: 'B',
  },
  {
    id: 'c',
    youtubeId: 'videoC',
    title: 'Hashing Overview',
    course: 'data-structure',
    topic: 'hashing',
    kind: 'explanation',
    durationSeconds: 125,
    lang: 'ar',
    publishedAt: '2026-02-01',
    description: 'C',
  },
];

describe('video data file', () => {
  it('keeps required fields valid and unique', () => {
    expect(VIDEOS.length).toBeGreaterThan(0);
    expect(YOUTUBE_CHANNEL_URL).toMatch(/^https:\/\/www\.youtube\.com\/channel\//);
    expect(new Set(VIDEOS.map((video) => video.id)).size).toBe(VIDEOS.length);
    expect(new Set(VIDEOS.map((video) => video.youtubeId)).size).toBe(VIDEOS.length);
    for (const video of VIDEOS) {
      expect(video.id).toBeTruthy();
      expect(video.youtubeId).toBeTruthy();
      expect(video.title).toBeTruthy();
      expect(video.course).toBeTruthy();
      expect(video.topic).toBeTruthy();
      expect(VIDEO_KINDS).toContain(video.kind);
      expect(VIDEO_LANGS).toContain(video.lang);
      expect(video.durationSeconds).toBeGreaterThan(0);
      expect(video.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(video.description).toBeTruthy();
    }
  });

  it('stores video ids only in the data file', () => {
    for (const video of VIDEOS) {
      expect(video.youtubeId.length).toBeGreaterThan(4);
    }
    const filesToScan = [
      'src/features/videos/VideosPage.tsx',
      'src/features/videos/components/VideoCard.tsx',
      'src/features/videos/components/TopicVideos.tsx',
      'src/shared/layout/Header.tsx',
      'src/shared/layout/Layout.tsx',
      'src/app/routes.ts',
    ];
    for (const file of filesToScan) {
      const text = readFileSync(new URL(`../../../${file}`, import.meta.url), 'utf8');
      for (const video of VIDEOS) {
        expect(text.includes(video.youtubeId), `${file} must not hardcode ${video.youtubeId}`).toBe(false);
      }
    }
  });

  it('builds links from the data helper, not from components', () => {
    const video = VIDEOS[0];
    expect(videosForTopic(video.course, video.topic)).toContainEqual(video);
    expect(videosForTopic(video.course, 'missing-topic')).toEqual([]);
    expect(videosForTopic(undefined, undefined)).toEqual([]);
    expect(videosForCourse(video.course)).toContainEqual(video);
    expect(youtubeWatchUrl(video.youtubeId)).toContain(video.youtubeId);
    expect(youtubeEmbedUrl(video.youtubeId)).toContain('youtube-nocookie.com/embed/');
    expect(youtubeThumbnailUrl(video.youtubeId)).toContain(video.youtubeId);
    expect(youtubeThumbnailUrl(video.youtubeId)).toContain('hqdefault');
    expect(youtubeThumbnailUrl(video.youtubeId, 'mq')).toContain('mqdefault');
    expect(allVideosNewestFirst()[0].publishedAt >= allVideosNewestFirst().at(-1)!.publishedAt).toBe(true);
  });
});

describe('videos topic ordering', () => {
  const original = VIDEOS.slice();
  it('orders explanation before walkthrough then newest first', () => {
    const sorted = sortTopicVideos(sample);
    expect(sorted.map((video) => video.id)).toEqual(['c', 'a', 'b']);
    expect(sample.slice().sort(compareNewestFirst).map((video) => video.id)).toEqual(['b', 'c', 'a']);
  });
  it('keeps the live data untouched by tests', () => {
    expect(VIDEOS).toEqual(original);
  });
});

describe('video filtering and grouping', () => {
  it('matches title and topic slug as the user types', () => {
    expect(filterVideos(sample, { query: 'segment' }).map((video) => video.id)).toEqual(['a', 'b']);
    expect(filterVideos(sample, { query: 'hash' }).map((video) => video.id)).toEqual(['c']);
    expect(filterVideos(sample, { query: 'SEGMENT TREE' }).length).toBe(2);
    expect(filterVideos(sample, { query: 'nothing-here' })).toEqual([]);
    expect(filterVideos(sample, { query: '', course: ALL_COURSES }).length).toBe(3);
  });

  it('filters by course and combines with the search', () => {
    expect(filterVideos(sample, { course: 'data-structure' }).map((video) => video.id)).toEqual(['c']);
    expect(filterVideos(sample, { course: 'advanced-data-structure', query: 'walk' }).map((video) => video.id)).toEqual(['b']);
  });

  it('groups by course order with newest first inside each group', () => {
    const groups = groupVideosByCourse(sample, ['data-structure', 'advanced-data-structure']);
    expect(groups.map((group) => group.course)).toEqual(['data-structure', 'advanced-data-structure']);
    expect(groups[1].videos.map((video) => video.id)).toEqual(['b', 'a']);
    expect(groupVideosByCourse(sample).map((group) => group.course)).toEqual(['advanced-data-structure', 'data-structure']);
    expect(coursesWithVideos(sample)).toEqual(['advanced-data-structure', 'data-structure']);
  });

  it('formats durations as clock strings', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(90)).toBe('1:30');
    expect(formatDuration(125)).toBe('2:05');
    expect(formatDuration(3660)).toBe('1:01:00');
    expect(formatDuration(-5)).toBe('0:00');
  });
});
