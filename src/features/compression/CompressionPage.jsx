// @ts-check

import { useMemo } from 'react';
import CompressionShell from './components/CompressionShell.jsx';
import { useCompressionStore } from './compressionStore.js';
import { useCompression } from './hooks/useCompression.js';

/**
 * @param {{ part: 'lossless'|'lossy' }} props
 */
export default function CompressionPage({ part }) {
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
      selectGroup: (groupId) => store().selectGroup(groupId),
      selectAlgorithm: (id) => store().selectAlgorithm(id),
      setField: (field, value) => store().setField(field, value),
      setParam: (field, value) => store().setParam(field, value),
      setMediaPreset: (preset) => store().setMediaPreset(preset),
      setInputSource: (source) => store().setInputSource(source),
      setSampleCount: (count) => store().setSampleCount(count),
      setImageSize: (size) => store().setImageSize(size),
      run: (options) => store().run(options),
      decode: () => store().decode(),
      togglePlay: () => store().togglePlay(),
      next: () => store().next(),
      prev: () => store().prev(),
      seek: (index) => store().seek(index),
      resetPlayback: () => store().resetPlayback(),
      setSpeed: (value) => store().setSpeed(value),
      setLang: (value) => store().setLang(value),
      setCodeOpen: (open) => store().setCodeOpen(open),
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
