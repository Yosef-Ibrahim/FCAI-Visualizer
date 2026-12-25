// Left-panel facts for the current step. Every row is built from the selected
// step state (looked up by id), so the panel always matches the URL.

import type { TranslateFn } from '@/hooks/useT';
import { getCacheWalkStep } from '../engine/cacheWalkthrough';
import {
  formatOffset,
  formatPa,
  formatPpn,
  formatVa,
  formatVpn,
  getVirtualMemoryStep,
} from '../engine/virtualMemory';
import { getInstructionFormatsStep } from '../engine/instructionFormats';
import { getDramStep } from '../engine/dram';
import { getIeee754Step } from '../engine/ieee754';
import { getMemoryLayoutStep } from '../engine/memoryLayout';
import type { LessonId } from './types';

export interface DetailRow {
  id: string;
  label: string;
  value: string;
}

const hexAddress = (value: number): string => `0x${value.toString(16).toUpperCase()}`;

export function lessonDetailRows(lesson: LessonId, stepId: string, t: TranslateFn): DetailRow[] {
  const rows: DetailRow[] = [];
  const add = (id: string, labelKey: string, value: string): void => {
    rows.push({ id, label: t(labelKey), value });
  };

  if (lesson === 'cache-direct' || lesson === 'cache-associative') {
    const step = getCacheWalkStep(stepId);
    if (!step) return rows;
    add('contract', 'labels.contractStep', step.contract);
    add('assoc', 'labels.associativity', t(`cacheWalk.labels.assoc${step.associativity}`));
    if (step.inspector) {
      const { reveal } = step.inspector;
      if (reveal.block) add('block', 'labels.block', String(step.inspector.block));
      if (reveal.index) add('index', 'labels.index', String(step.inspector.index));
      if (reveal.tag) add('tag', 'labels.tag', String(step.inspector.tag));
      if (reveal.offset) {
        add('offset', 'cacheWalk.labels.blockOffset', String(step.inspector.offset));
      }
      if (reveal.word) add('word', 'labels.word', `w${step.inspector.word}`);
    }
    if (step.stats) {
      add('hits', 'labels.hits', String(step.stats.hits));
      add('misses', 'labels.misses', String(step.stats.misses));
      add(
        'hitRate',
        'labels.hitRate',
        t('labels.percentValue', { percent: Math.round(step.stats.hitRate * 1000) / 10 }),
      );
    }
    return rows;
  }

  if (lesson === 'virtual-memory') {
    const step = getVirtualMemoryStep(stepId);
    if (!step) return rows;
    add('va', 'labels.virtualAddress', formatVa(step.va));
    add('vpn', 'labels.vpn', formatVpn(step.vpn));
    add('offset', 'labels.offset', formatOffset(step.offset));
    if (step.ppn !== null) add('ppn', 'labels.ppn', formatPpn(step.ppn));
    if (step.pa !== null) add('pa', 'labels.physicalAddress', formatPa(step.pa));
    add('result', 'labels.result', t(`labels.${step.kind}`));
    return rows;
  }

  if (lesson === 'instruction-formats') {
    const step = getInstructionFormatsStep(stepId);
    if (!step) return rows;
    add('format', 'labels.format', step.format);
    add('assembly', 'labels.assembly', step.assembly);
    add('hex', 'labels.hex', step.hex);
    if (step.pc !== null) add('pc', 'labels.pc', hexAddress(step.pc));
    if (step.pcPlus4 !== null) add('pcPlus4', 'labels.pcPlus4', hexAddress(step.pcPlus4));
    if (step.target !== null) add('target', 'labels.target', hexAddress(step.target));
    return rows;
  }

  if (lesson === 'dram') {
    const step = getDramStep(stepId);
    if (!step) return rows;
    add('address', 'labels.address', `0b${step.binary} = ${step.address}`);
    add('row', 'labels.row', `${step.row} (${step.rowBits})`);
    add('column', 'labels.column', `${step.column} (${step.colBits})`);
    add('result', 'labels.result', t(step.rowHit ? 'labels.rowHit' : 'labels.rowMiss'));
    add('accessTime', 'labels.accessTime', t('labels.timeValue', { value: step.accessNs }));
    add('elapsed', 'labels.elapsed', t('labels.timeValue', { value: step.elapsedNs }));
    add('rowHits', 'labels.rowHits', String(step.rowHits));
    add('rowMisses', 'labels.rowMisses', String(step.rowMisses));
    return rows;
  }

  if (lesson === 'ieee754') {
    const step = getIeee754Step(stepId);
    if (!step) return rows;
    if (step.hex) add('hex', 'labels.hex', step.hex);
    if (step.sign !== null) add('sign', 'labels.sign', String(step.sign));
    if (step.unbiased !== null) add('unbiased', 'labels.unbiasedExponent', String(step.unbiased));
    if (step.exponentField !== null) {
      add('exponent', 'labels.exponentField', `${step.exponentField} (${step.exponentBits})`);
    }
    if (step.fractionValue !== null) {
      add('fractionValue', 'labels.fractionValue', String(step.fractionValue));
    }
    if (step.value !== null) add('value', 'labels.value', String(step.value));
    if (step.bias !== null) add('bias', 'labels.bias', String(step.bias));
    if (step.exponentWidth !== null) {
      add('exponentWidth', 'labels.exponentWidth', String(step.exponentWidth));
    }
    if (step.fractionWidth !== null) {
      add('fractionWidth', 'labels.fractionWidth', String(step.fractionWidth));
    }
    return rows;
  }

  const step = getMemoryLayoutStep(stepId);
  if (!step) return rows;
  add('base', 'labels.baseAddress', hexAddress(step.base));
  if (step.word !== null) add('word', 'labels.word', hexAddress(step.word));
  if (step.offset !== null) add('offset', 'labels.offset', String(step.offset));
  if (step.arrayIndex !== null) add('index', 'labels.index', String(step.arrayIndex));
  if (step.address !== null) add('address', 'labels.address', hexAddress(step.address));
  if (step.structSize !== null) {
    add('size', 'labels.size', t('labels.bytesValue', { size: step.structSize }));
  }
  if (step.paddingBytes > 0) {
    add('padding', 'labels.padding', t('labels.bytesValue', { size: step.paddingBytes }));
  }
  return rows;
}
