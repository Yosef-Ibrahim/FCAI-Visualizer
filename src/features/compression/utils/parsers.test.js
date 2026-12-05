import { describe, it, expect } from 'vitest';
import {
  CompressionInputError,
  parseSignalText,
  parseBlockText,
  parseFrequencyJson,
  parseCoefficientsText,
  parseEncodedJson,
  describeError,
} from './parsers.js';

const block = [
  '52 55 61 66 70 61 64 73',
  '63 59 55 90 109 85 69 72',
  '62 59 68 113 144 104 66 73',
  '63 58 71 122 154 106 70 69',
  '67 61 68 104 126 88 68 70',
  '79 65 60 70 77 68 58 75',
  '85 71 64 59 55 61 65 83',
  '87 79 69 68 65 76 78 94',
].join('\n');

describe('signal parser', () => {
  it('splits on spaces, commas, semicolons and newlines', () => {
    expect(parseSignalText('10, 12;13\n11  17')).toEqual([10, 12, 13, 11, 17]);
  });

  it('keeps negative and decimal samples', () => {
    expect(parseSignalText('-10.5, 0, 3.25')).toEqual([-10.5, 0, 3.25]);
  });

  it.each([
    ['', 'signalEmpty'],
    ['1, two', 'signalNumbers'],
    ['2048', 'signalRange'],
  ])('rejects %j with %s', (value, key) => {
    expect(() => parseSignalText(value)).toThrow(new RegExp(key));
  });
});

describe('block parser', () => {
  it('accepts the lecture block separated by spaces', () => {
    const parsed = parseBlockText(block);
    expect(parsed).toHaveLength(8);
    expect(parsed[0]).toEqual([52, 55, 61, 66, 70, 61, 64, 73]);
  });

  it('accepts comma-separated rows', () => {
    const commas = block.split('\n').map((row) => row.replaceAll(' ', ', ')).join('\n');
    expect(parseBlockText(commas)).toEqual(parseBlockText(block));
  });

  it('rejects the wrong number of rows or columns', () => {
    expect(() => parseBlockText(block.split('\n').slice(0, 7).join('\n'))).toThrow(CompressionInputError);
    expect(() => parseBlockText(block.split('\n').map((row) => row.split(' ').slice(0, 7).join(' ')).join('\n'))).toThrow(CompressionInputError);
  });

  it('rejects pixel values outside 0..255', () => {
    const invalid = block.split('\n');
    invalid[0] = '256 55 61 66 70 61 64 73';
    expect(() => parseBlockText(invalid.join('\n'))).toThrow(/blockRange/);
  });
});

describe('frequency parser', () => {
  it('parses a symbol table', () => {
    expect(parseFrequencyJson('{"A":80,"B":2,"C":18}')).toEqual({ A: 80, B: 2, C: 18 });
  });

  it.each([
    ['not json', 'frequenciesInvalid'],
    ['[]', 'frequenciesInvalid'],
    ['{}', 'frequenciesInvalid'],
    ['{"AB":2}', 'frequenciesSymbols'],
    ['{"A":0}', 'frequenciesValues'],
    ['{"A":1.5}', 'frequenciesValues'],
  ])('rejects %s with %s', (value, key) => {
    expect(() => parseFrequencyJson(value)).toThrow(new RegExp(key));
  });
});

describe('coefficient parser', () => {
  it('accepts up to four coefficients', () => {
    expect(parseCoefficientsText('0.75, -0.25')).toEqual([0.75, -0.25]);
  });

  it('rejects an empty list, five coefficients or out-of-range values', () => {
    expect(() => parseCoefficientsText('')).toThrow(/coefficientsInvalid/);
    expect(() => parseCoefficientsText('1 1 1 1 1')).toThrow(/coefficientsInvalid/);
    expect(() => parseCoefficientsText('3')).toThrow(/coefficientsInvalid/);
  });
});

describe('encoded payload parser', () => {
  it('parses JSON', () => {
    expect(parseEncodedJson('{"codes":[65]}')).toEqual({ codes: [65] });
  });

  it('reports invalid JSON and oversized payloads', () => {
    expect(() => parseEncodedJson('{')).toThrow(/encodedInvalid/);
    expect(() => parseEncodedJson(`"${'a'.repeat(100001)}"`)).toThrow(/encodedTooLong/);
  });
});

describe('engine error mapping', () => {
  it('keeps parser keys', () => {
    expect(describeError(new CompressionInputError('blockShape'))).toEqual({ key: 'blockShape', detail: 'blockShape' });
  });

  it('maps raw engine messages to translation keys', () => {
    expect(describeError(new Error('Input text must contain at most 256 characters.')).key).toBe('textTooLong');
    expect(describeError(new Error('LZW accepts 7-bit ASCII symbols only.')).key).toBe('asciiOnly');
    expect(describeError(new Error('Enter an 8×8 block containing pixel values from 0 to 255.')).key).toBe('blockShape');
    expect(describeError(new Error('Unknown failure')).key).toBe('runFailed');
  });
});
