// @ts-check

import { useMemo } from 'react';
import CompressionShell from './components/CompressionShell';
import { useCompressionStore } from './compressionStore';
import { useCompression } from './hooks/useCompression';

/**
 * @param {{ part: 'lossless'|'lossy' }} props
 */
export default function CompressionPage({ part }: { part: 'lossless' | 'lossy' }) {
  useCompression(part);

  const algoId = useCompressionStore((state) => state.algoId);
  const input = useCompressionStore((state) => state.input);
  const params = useCompressionStore((state) => state.params);
  const result = useCompressionStore((state) => state.result);
  const steps = useCompressionStore((state) => state.steps);
  const stepIdx = useCompressionStore((state) => state.stepIdx);
  const playing = useCompressionStore((state) => state.playing);
  const speed = useCompressionStore((state) => state.speed);
  const lang = useCompressionStore((state) => state.lang);
  const error = useCompressionStore((state) => state.error);
  const mediaPreset = useCompressionStore((state) => state.mediaPreset);
  const summary = useCompressionStore((state) => state.summary);
  const encodedText = useCompressionStore((state) => state.encodedText);
  const decoded = useCompressionStore((state) => state.decoded);
  const codeOpen = useCompressionStore((state) => state.codeOpen);
  const reducedMotion = useCompressionStore((state) => state.reducedMotion);

  const actions = useMemo(() => {
    const store = () => useCompressionStore.getState();
    return {
      selectGroup: (groupId: string) => store().selectGroup(groupId),
      selectAlgorithm: (id: string) => store().selectAlgorithm(id),
      setField: (field: string, value: unknown) => store().setField(field, value),
      setParam: (field: string, value: unknown) => store().setParam(field, value),
      setMediaPreset: (preset: string) => store().setMediaPreset(preset),
      setInputSource: (source: string) => store().setInputSource(source),
      setSampleCount: (count: number) => store().setSampleCount(count),
      setImageSize: (size: number) => store().setImageSize(size),
      run: (options?: Record<string, unknown>) => store().run(options),
      decode: () => store().decode(),
      togglePlay: () => store().togglePlay(),
      next: () => store().next(),
      prev: () => store().prev(),
      seek: (index: number) => store().seek(index),
      resetPlayback: () => store().resetPlayback(),
      setSpeed: (value: number) => store().setSpeed(value),
      setLang: (value: string) => store().setLang(value),
      setCodeOpen: (open: boolean) => store().setCodeOpen(open),
      reset: () => store().reset(),
    };
  }, []);

  return (
    <CompressionShell
      part={part}
      state={{
        algoId,
        input,
        params,
        result,
        steps,
        stepIdx,
        playing,
        speed,
        lang,
        error,
        mediaPreset,
        summary,
        encodedText,
        decoded,
        codeOpen,
        reducedMotion,
      }}
      actions={actions}
    />
  );
}
