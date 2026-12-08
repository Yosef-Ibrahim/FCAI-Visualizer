// @ts-check

import ArithmeticScene from '../scenes/ArithmeticScene';
import DictionaryScene from '../scenes/DictionaryScene';
import HuffmanScene from '../scenes/HuffmanScene';
import Lz77Scene from '../scenes/Lz77Scene';
import DctScene from '../scenes/DctScene';
import WaveformScene from '../scenes/WaveformScene';

/**
 * @param {object} props
 * @param {object} props.algorithm
 * @param {string} props.algoId
 * @param {string} props.text
 * @param {object|null} props.result
 * @param {object[]} props.steps
 * @param {number} props.stepIdx
 * @param {object|null} props.step
 * @param {{ search: number, lookahead: number }} props.window
 */
interface CompressionSceneProps {
  algorithm: { id: string; scene: string; [key: string]: unknown };
  algoId: string;
  text: string;
  result: Record<string, unknown> | null;
  steps: Array<Record<string, unknown>>;
  stepIdx: number;
  step: Record<string, unknown> | null;
  window: { search: number; lookahead: number };
}

export default function CompressionScene({ algorithm, algoId, text, result, steps, stepIdx, step, window }: CompressionSceneProps) {
  switch (algorithm.scene) {
    case 'lz77':
      return <Lz77Scene text={text} result={result as Parameters<typeof Lz77Scene>[0]["result"]} step={step as Parameters<typeof Lz77Scene>[0]["step"]} window={window} />;
    case 'huffman':
      return <HuffmanScene algoId={algoId} result={result as Parameters<typeof HuffmanScene>[0]["result"]} steps={steps as Parameters<typeof HuffmanScene>[0]["steps"]} stepIdx={stepIdx} step={step as Parameters<typeof HuffmanScene>[0]["step"]} />;
    case 'arithmetic':
      return <ArithmeticScene result={result as Parameters<typeof ArithmeticScene>[0]["result"]} step={step as Parameters<typeof ArithmeticScene>[0]["step"]} text={text} />;
    case 'dictionary':
      return <DictionaryScene algoId={algoId} text={text} result={result as Parameters<typeof DictionaryScene>[0]["result"]} step={step as Parameters<typeof DictionaryScene>[0]["step"]} />;
    case 'waveform':
      return <WaveformScene result={result as Parameters<typeof WaveformScene>[0]["result"]} step={step as Parameters<typeof WaveformScene>[0]["step"]} />;
    case 'dct':
      return <DctScene result={result as Parameters<typeof DctScene>[0]["result"]} step={step as Parameters<typeof DctScene>[0]["step"]} />;
    default:
      return null;
  }
}
