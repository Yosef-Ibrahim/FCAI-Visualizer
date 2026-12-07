import { describe, it, expect } from 'vitest';
import {
  ALGORITHMS,
  ALGORITHM_GROUPS,
  PART_ALGORITHMS,
  DEFAULT_ALGO_BY_PART,
  algorithmFor,
  algorithmsForPart,
  defaultInputFor,
  defaultParamsFor,
} from './index';
import { encodedPayloadText, decodedPayloadValue } from '../utils/payload';
import { parseLZ77Tokens } from './lz77';

const LOSSLESS = ['lz77', 'lz78', 'lzw', 'huffman', 'modifiedHuffman', 'adaptiveHuffman', 'arithmetic'];
const LOSSY = ['dpcm', 'linear', 'dct'];

describe('ALGORITHMS map', () => {
  it('lists every algorithm exactly once', () => {
    expect(Object.keys(ALGORITHMS).sort()).toEqual([...LOSSLESS, ...LOSSY].sort());
    Object.values(ALGORITHMS).forEach((algorithm) => {
      expect(algorithm.id).toBeTruthy();
      expect(algorithm.family).toBe(algorithm.part);
      expect(algorithm.medium).toBeTruthy();
      expect(algorithm.scene).toBeTruthy();
      expect(algorithm.inputKind).toBeTruthy();
      expect(typeof algorithm.run).toBe('function');
      expect(algorithm.limits).toBeTypeOf('object');
    });
  });

  it('groups every algorithm under its own family', () => {
    Object.entries(PART_ALGORITHMS).forEach(([part, ids]) => {
      const grouped = (ALGORITHM_GROUPS as Record<string, ReadonlyArray<{ id: string; algos: readonly string[] }>>)[part].flatMap((group) => group.algos);
      expect(grouped.sort()).toEqual([...ids].sort());
      ids.forEach((id) => {
        expect((ALGORITHMS as Record<string, typeof ALGORITHMS[keyof typeof ALGORITHMS]>)[id].part).toBe(part);
        expect((ALGORITHM_GROUPS as Record<string, ReadonlyArray<{ id: string; algos: readonly string[] }>>)[part].some((group) => group.algos.includes(id))).toBe(true);
      });
    });
    expect(ALGORITHMS[DEFAULT_ALGO_BY_PART.lossless]).toBeTruthy();
    expect(ALGORITHMS[DEFAULT_ALGO_BY_PART.lossy]).toBeTruthy();
  });

  it('looks algorithms up by id and family', () => {
    expect(algorithmFor('huffman').medium).toBe('tree');
    expect(() => algorithmFor('missing')).toThrow(/Unknown compression algorithm/);
    expect(algorithmsForPart('lossy').map((algorithm) => algorithm.id)).toEqual([...LOSSY]);
  });

  it.each([...LOSSLESS, ...LOSSY])('runs %s with its defaults', (id) => {
    const algorithm = (ALGORITHMS as Record<string, typeof ALGORITHMS[keyof typeof ALGORITHMS]>)[id];
    const output = algorithm.run(defaultInputFor(id), defaultParamsFor(id));
    expect(output.steps.length).toBeGreaterThan(0);
    expect(output.result).toBeTypeOf('object');
    output.steps.forEach((step: Record<string, unknown>) => {
      expect(step.type).toBeTruthy();
      expect(step.msgKey).toMatch(/^catalog:/);
    });
  });

  it.each(LOSSLESS)('round-trips %s through the serialized payload', (id) => {
    const algorithm = (ALGORITHMS as Record<string, typeof ALGORITHMS[keyof typeof ALGORITHMS]>)[id];
    const input = defaultInputFor(id);
    const params = defaultParamsFor(id);
    const { result } = algorithm.run(input, params);
    const text = encodedPayloadText(id, result);

    expect(text).toBeTruthy();
    const decodeKind = 'decodeKind' in algorithm ? algorithm.decodeKind : undefined;
    const decoded = decodeKind === 'tokens' ? text : parsed(text);
    expect(algorithm.decode).toBeTypeOf('function');
    const output = algorithm.decode!(decoded);
    expect(output.text).toBe(input.text);
  });

  it('serializes LZ77 tags in the readable editor format', () => {
    const { result } = ALGORITHMS.lz77.run(defaultInputFor('lz77'), defaultParamsFor('lz77'));
    const tags = parseLZ77Tokens(encodedPayloadText('lz77', result));
    expect(tags).toEqual(result.tokens);
  });

  it('exposes decoded payload values for the store', () => {
    const { result } = ALGORITHMS.lzw.run(defaultInputFor('lzw'), defaultParamsFor('lzw'));
    expect(decodedPayloadValue('lzw', result)).toEqual({ codes: result.codes });
    expect(decodedPayloadValue('dct', {})).toBeNull();
  });
});

function parsed(text: string): unknown {
  return JSON.parse(text);
}
