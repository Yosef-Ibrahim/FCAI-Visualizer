// ── IEEE 754 floating point (§3.5) ──────────────────────────────────────────
// Single precision: 1 sign bit, 8 exponent bits (bias 127), 23 fraction bits.
// Double precision: 1 sign bit, 11 exponent bits (bias 1023), 52 fraction bits.
// The walkthrough encodes 0.75 = 1.1₂ × 2⁻¹ into both precisions, then decodes
// the single-precision bit pattern 11000000101000000000000000000000 (0xC0A00000)
// back to −5.0.

import {
  buildStepMap,
  lessonStepId,
  type LessonId,
  type LessonStepBase,
} from '../lessons/types';

export const IEEE754_ID: LessonId = 'ieee754';
export const SINGLE_SIGN_BITS = 1;
export const SINGLE_EXP_BITS = 8;
export const SINGLE_FRAC_BITS = 23;
export const SINGLE_BIAS = 127;
export const SINGLE_WIDTH = 32;
export const DOUBLE_EXP_BITS = 11;
export const DOUBLE_FRAC_BITS = 52;
export const DOUBLE_BIAS = 1023;
export const DOUBLE_WIDTH = 64;

export const ENCODED_VALUE = 0.75;
export const SINGLE_VALUE_HEX = '0x3F400000';
export const DOUBLE_VALUE_HEX = '0x3FE8000000000000';
export const DECODE_BITS = '11000000101000000000000000000000';
export const DECODE_HEX = '0xC0A00000';
export const DECODE_VALUE = -5;

export type Ieee754Kind =
  | 'layout'
  | 'binary'
  | 'sign'
  | 'exponent'
  | 'fraction'
  | 'assembleSingle'
  | 'double'
  | 'unpackBits'
  | 'unpackValue';

export type Ieee754Mode = 'single' | 'double' | 'none';

export interface Ieee754Step extends LessonStepBase {
  kind: Ieee754Kind;
  mode: Ieee754Mode;
  /** Bit pattern when this step shows one, MSB first. */
  bits: string | null;
  hex: string | null;
  sign: number | null;
  exponentField: number | null;
  exponentBits: string | null;
  fractionBits: string | null;
  /** Value of the fraction field, e.g. 0.25 for `0100…`. */
  fractionValue: number | null;
  /** Unbiased exponent. */
  unbiased: number | null;
  /** Normalized significand as text, e.g. `1.1`. */
  normalized: string | null;
  /** Decoded floating-point value when this step decodes one. */
  value: number | null;
  bias: number | null;
  exponentWidth: number | null;
  fractionWidth: number | null;
}

export function bitsToHex(bits: string): string {
  const hex = BigInt(`0b${bits}`).toString(16).toUpperCase();
  return `0x${hex.padStart(bits.length / 4, '0')}`;
}

export function fractionValueOf(fractionBits: string): number {
  if (!fractionBits) return 0;
  return parseInt(fractionBits, 2) / 2 ** fractionBits.length;
}

function singleBits(sign: number, exponentField: number, fractionBits: string): string {
  return `${sign}${exponentField.toString(2).padStart(SINGLE_EXP_BITS, '0')}${fractionBits}`;
}

function doubleBits(sign: number, exponentField: number, fractionBits: string): string {
  return `${sign}${exponentField.toString(2).padStart(DOUBLE_EXP_BITS, '0')}${fractionBits}`;
}

function buildSteps(): Ieee754Step[] {
  const steps: Ieee754Step[] = [];
  const base = {
    bits: null as string | null,
    hex: null as string | null,
    sign: null as number | null,
    exponentField: null as number | null,
    exponentBits: null as string | null,
    fractionBits: null as string | null,
    fractionValue: null as number | null,
    unbiased: null as number | null,
    normalized: null as string | null,
    value: null as number | null,
    bias: null as number | null,
    exponentWidth: null as number | null,
    fractionWidth: null as number | null,
  };

  const push = (step: Omit<Ieee754Step, 'id' | 'index'>): void => {
    const index = steps.length + 1;
    steps.push({ ...step, id: lessonStepId(IEEE754_ID, index), index });
  };

  // 1. Single-precision layout.
  push({
    ...base,
    kind: 'layout',
    mode: 'single',
    bias: SINGLE_BIAS,
    exponentWidth: SINGLE_EXP_BITS,
    fractionWidth: SINGLE_FRAC_BITS,
    msgKey: 'ieee754.layoutSingle',
    msgParams: {
      signBits: SINGLE_SIGN_BITS,
      exponentBits: SINGLE_EXP_BITS,
      fractionBits: SINGLE_FRAC_BITS,
      bias: SINGLE_BIAS,
    },
  });

  // 2. 0.75 in binary = 1.1₂ × 2⁻¹.
  push({
    ...base,
    kind: 'binary',
    mode: 'single',
    sign: 0,
    normalized: '1.1',
    unbiased: -1,
    bias: SINGLE_BIAS,
    msgKey: 'ieee754.binary',
    msgParams: { value: '0.75', normalized: '1.1', exponent: -1 },
  });

  // 3. Sign bit.
  const sign = 0;
  push({
    ...base,
    kind: 'sign',
    mode: 'single',
    sign,
    msgKey: 'ieee754.sign',
    msgParams: { sign },
  });

  // 4. Biased exponent: −1 + 127 = 126 = 01111110₂.
  const exponentField = -1 + SINGLE_BIAS;
  const exponentBits = exponentField.toString(2).padStart(SINGLE_EXP_BITS, '0');
  push({
    ...base,
    kind: 'exponent',
    mode: 'single',
    sign,
    unbiased: -1,
    bias: SINGLE_BIAS,
    exponentField,
    exponentBits,
    msgKey: 'ieee754.exponent',
    msgParams: { unbiased: -1, bias: SINGLE_BIAS, field: exponentField, bits: exponentBits },
  });

  // 5. Fraction: the `1` after the leading bit, padded to 23 bits.
  const fractionBits = '1'.padEnd(SINGLE_FRAC_BITS, '0');
  push({
    ...base,
    kind: 'fraction',
    mode: 'single',
    sign,
    exponentField,
    exponentBits,
    fractionBits,
    fractionValue: 0.5,
    msgKey: 'ieee754.fraction',
    msgParams: { bits: fractionBits, width: SINGLE_FRAC_BITS },
  });

  // 6. Assemble single precision.
  const single = singleBits(sign, exponentField, fractionBits);
  push({
    ...base,
    kind: 'assembleSingle',
    mode: 'single',
    sign,
    exponentField,
    exponentBits,
    fractionBits,
    fractionValue: 0.5,
    normalized: '1.1',
    unbiased: -1,
    value: ENCODED_VALUE,
    bits: single,
    hex: bitsToHex(single),
    msgKey: 'ieee754.assembleSingle',
    msgParams: { bits: `${sign} ${exponentBits} ${fractionBits}`, hex: bitsToHex(single) },
  });

  // 7. Same value in double precision.
  const doubleExponentField = -1 + DOUBLE_BIAS;
  const doubleExponentBits = doubleExponentField.toString(2).padStart(DOUBLE_EXP_BITS, '0');
  const doubleFractionBits = '1'.padEnd(DOUBLE_FRAC_BITS, '0');
  const double = doubleBits(sign, doubleExponentField, doubleFractionBits);
  push({
    ...base,
    kind: 'double',
    mode: 'double',
    sign,
    exponentField: doubleExponentField,
    exponentBits: doubleExponentBits,
    fractionBits: doubleFractionBits,
    fractionValue: 0.5,
    unbiased: -1,
    normalized: '1.1',
    value: ENCODED_VALUE,
    bits: double,
    hex: bitsToHex(double),
    bias: DOUBLE_BIAS,
    exponentWidth: DOUBLE_EXP_BITS,
    fractionWidth: DOUBLE_FRAC_BITS,
    msgKey: 'ieee754.double',
    msgParams: {
      hex: bitsToHex(double),
      exponentField: doubleExponentField,
      bias: DOUBLE_BIAS,
      width: DOUBLE_FRAC_BITS,
    },
  });

  // 8. Unpack 11000000101000000000000000000000 one field at a time.
  const decodeSign = Number(DECODE_BITS[0]);
  const decodeExponentBits = DECODE_BITS.slice(1, 1 + SINGLE_EXP_BITS);
  const decodeExponentField = parseInt(decodeExponentBits, 2);
  const decodeFractionBits = DECODE_BITS.slice(1 + SINGLE_EXP_BITS);
  const decodeFraction = fractionValueOf(decodeFractionBits);
  push({
    ...base,
    kind: 'unpackBits',
    mode: 'single',
    sign: decodeSign,
    exponentField: decodeExponentField,
    exponentBits: decodeExponentBits,
    fractionBits: decodeFractionBits,
    fractionValue: decodeFraction,
    bits: DECODE_BITS,
    hex: bitsToHex(DECODE_BITS),
    bias: SINGLE_BIAS,
    exponentWidth: SINGLE_EXP_BITS,
    fractionWidth: SINGLE_FRAC_BITS,
    msgKey: 'ieee754.unpackBits',
    msgParams: {
      bits: DECODE_BITS,
      hex: bitsToHex(DECODE_BITS),
      sign: decodeSign,
      exponentField: decodeExponentField,
      fractionBits: decodeFractionBits,
    },
  });

  // 9. Decode the value: −1.25 × 2² = −5.0.
  const decodeUnbiased = decodeExponentField - SINGLE_BIAS;
  const decodeValue = (-1) ** decodeSign * (1 + decodeFraction) * 2 ** decodeUnbiased;
  push({
    ...base,
    kind: 'unpackValue',
    mode: 'single',
    sign: decodeSign,
    exponentField: decodeExponentField,
    exponentBits: decodeExponentBits,
    fractionBits: decodeFractionBits,
    fractionValue: decodeFraction,
    unbiased: decodeUnbiased,
    normalized: '1.01',
    value: decodeValue,
    bits: DECODE_BITS,
    hex: bitsToHex(DECODE_BITS),
    bias: SINGLE_BIAS,
    exponentWidth: SINGLE_EXP_BITS,
    fractionWidth: SINGLE_FRAC_BITS,
    msgKey: 'ieee754.unpackValue',
    msgParams: {
      hex: bitsToHex(DECODE_BITS),
      unbiased: decodeUnbiased,
      normalized: '1.01',
      value: decodeValue.toFixed(1),
    },
  });

  return steps;
}

export const IEEE754_STEPS: readonly Ieee754Step[] = buildSteps();
export const IEEE754_BY_ID: Record<string, Ieee754Step> = buildStepMap(IEEE754_STEPS);
export const IEEE754_STEP_IDS: readonly string[] = IEEE754_STEPS.map((step) => step.id);

export function getIeee754Step(id: string): Ieee754Step | undefined {
  return IEEE754_BY_ID[id];
}
