import { useEffect } from 'react';
import { youtubeThumbnailUrl } from '../../../../content/videos';
import type { VideoEntry } from '../../../../content/videos';

interface MetaSpec {
  selector: string;
  attribute: 'name' | 'property';
  key: string;
  content: string | null;
}

function resolveContent(videos: readonly VideoEntry[], pageTitle: string): Record<string, string | null> {
  const first = videos[0];
  return {
    'og:title': first ? first.title : pageTitle,
    'og:image': first ? youtubeThumbnailUrl(first.youtubeId) : null,
    'twitter:card': first ? 'summary_large_image' : null,
    'twitter:image': first ? youtubeThumbnailUrl(first.youtubeId) : null,
    description: first ? first.description : null,
  };
}

function upsertMeta(spec: MetaSpec): () => void {
  const existing = document.head.querySelector<HTMLMetaElement>(spec.selector);
  if (spec.content === null) {
    if (!existing) return () => {};
    const previous = existing.getAttribute('content');
    existing.remove();
    return () => {
      const el = document.createElement('meta');
      el.setAttribute(spec.attribute, spec.key);
      if (previous !== null) el.setAttribute('content', previous);
      document.head.appendChild(el);
    };
  }
  if (existing) {
    const previous = existing.getAttribute('content');
    existing.setAttribute('content', spec.content);
    return () => {
      if (previous === null) existing.removeAttribute('content');
      else existing.setAttribute('content', previous);
    };
  }
  const el = document.createElement('meta');
  el.setAttribute(spec.attribute, spec.key);
  el.setAttribute('content', spec.content);
  el.setAttribute('data-video-meta', '');
  document.head.appendChild(el);
  return () => el.remove();
}

/**
 * Keep the browser tab title and social metadata aligned with the current page
 * and its videos. When a video exists its title and thumbnail are exposed;
 * on cleanup the previous metadata is restored.
 */
export function useVideoMetadata(
  pageTitle: string,
  videos: readonly VideoEntry[],
  titleVideo: VideoEntry | null = videos[0] ?? null,
): void {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = titleVideo
      ? `${titleVideo.title} · ${pageTitle} · FCAI-Visualizer`
      : `${pageTitle} · FCAI-Visualizer`;

    const content = resolveContent(videos, pageTitle);
    const specs: MetaSpec[] = [
      { selector: 'meta[property="og:title"]', attribute: 'property', key: 'og:title', content: content['og:title'] ?? null },
      { selector: 'meta[property="og:image"]', attribute: 'property', key: 'og:image', content: content['og:image'] ?? null },
      { selector: 'meta[name="twitter:card"]', attribute: 'name', key: 'twitter:card', content: content['twitter:card'] ?? null },
      { selector: 'meta[name="twitter:image"]', attribute: 'name', key: 'twitter:image', content: content['twitter:image'] ?? null },
      { selector: 'meta[name="description"]', attribute: 'name', key: 'description', content: content.description ?? null },
    ];
    const undo = specs.map(upsertMeta);
    return () => {
      undo.reverse().forEach((restore) => restore());
      document.title = previousTitle;
    };
  }, [pageTitle, videos, titleVideo]);
}

export default useVideoMetadata;
