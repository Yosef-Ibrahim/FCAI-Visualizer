import { describe, expect, it } from 'vitest';
import {
  DECODE_BITS,
  DECODE_HEX,
  DOUBLE_VALUE_HEX,
  IEEE754_STEPS,
  SINGLE_BIAS,
  SINGLE_VALUE_HEX,
  bitsToHex,
  fractionValueOf,
  getIeee754Step,
} from './ieee754';

describe('IEEE 754 floating point (§3.5)', () => {
  it('uses 1/8/23 bits with bias 127 in single precision', () => {
    const layout = IEEE754_STEPS[0];
    expect(layout).toMatchObject({
      kind: 'layout',
      mode: 'single',
      bias: SINGLE_BIAS,
      exponentWidth: 8,
      fractionWidth: 23,
    });
  });

  it('encodes 0.75 as 1.1₂ × 2⁻¹ with exponent field 126', () => {
    expect(IEEE754_STEPS[1]).toMatchObject({ normalized: '1.1', unbiased: -1 });
    const exponent = IEEE754_STEPS[3];
    expect(exponent).toMatchObject({ exponentField: 126, exponentBits: '01111110' });
    expect(IEEE754_STEPS[2]).toMatchObject({ sign: 0 });
    expect(IEEE754_STEPS[4].fractionBits).toBe('10000000000000000000000');
    expect(IEEE754_STEPS[4].fractionBits).toHaveLength(23);
  });

  it('assembles 0x3F400000 in single and 0x3FE8000000000000 in double', () => {
    const single = IEEE754_STEPS[5];
    expect(single.hex).toBe(SINGLE_VALUE_HEX);
    expect(single.hex).toBe('0x3F400000');
    expect(single.value).toBeCloseTo(0.75);
    const double = IEEE754_STEPS[6];
    expect(double.hex).toBe(DOUBLE_VALUE_HEX);
    expect(double).toMatchObject({ exponentField: 1022, bias: 1023 });
    expect(double.fractionBits).toHaveLength(52);
    expect(double.bits).toHaveLength(64);
  });

  it('unpacks 0xC0A00000 back to −5.0', () => {
    expect(DECODE_BITS).toBe('11000000101000000000000000000000');
    expect(bitsToHex(DECODE_BITS)).toBe(DECODE_HEX);
    const bits = IEEE754_STEPS[7];
    expect(bits).toMatchObject({ sign: 1, exponentField: 129, fractionValue: 0.25 });
    expect(fractionValueOf(bits.fractionBits!)).toBeCloseTo(0.25);
    const value = IEEE754_STEPS[8];
    expect(value).toMatchObject({ unbiased: 2, normalized: '1.01', value: -5 });
    expect(value.msgParams.value).toBe('-5.0');
  });

  it('looks states up by stable id', () => {
    expect(IEEE754_STEPS).toHaveLength(9);
    expect(IEEE754_STEPS[0].id).toBe('ieee754:step-01');
    expect(getIeee754Step('ieee754:step-09')).toEqual(IEEE754_STEPS[8]);
  });
});
