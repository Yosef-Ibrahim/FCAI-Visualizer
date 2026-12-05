// @ts-check

import ArithmeticScene from '../scenes/ArithmeticScene.jsx';
import DictionaryScene from '../scenes/DictionaryScene.jsx';
import HuffmanScene from '../scenes/HuffmanScene.jsx';
import Lz77Scene from '../scenes/Lz77Scene.jsx';
import DctScene from '../scenes/DctScene.jsx';
import WaveformScene from '../scenes/WaveformScene.jsx';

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
export default function CompressionScene({ algorithm, algoId, text, result, steps, stepIdx, step, window }) {
  switch (algorithm.scene) {
    case 'lz77':
      return <Lz77Scene text={text} result={result} step={step} window={window} />;
    case 'huffman':
      return <HuffmanScene algoId={algoId} result={result} steps={steps} stepIdx={stepIdx} step={step} />;
    case 'arithmetic':
      return <ArithmeticScene result={result} step={step} text={text} />;
    case 'dictionary':
      return <DictionaryScene algoId={algoId} text={text} result={result} step={step} />;
    case 'waveform':
      return <WaveformScene result={result} step={step} />;
    case 'dct':
      return <DctScene result={result} step={step} />;
    default:
      return null;
  }
}
