import { describe, expect, it } from 'vitest';
import en from '../../../i18n/locales/en/coLessons.json';
import ar from '../../../i18n/locales/ar/coLessons.json';
import ja from '../../../i18n/locales/ja/coLessons.json';
import zh from '../../../i18n/locales/zh/coLessons.json';
import {
  advancedDataStructureCourse,
  computerOrganizationCourse,
  dataStructureCourse,
} from '../../../data/courses';
import { LESSON_CODE } from './code';
import { lessonDetailRows } from './details';
import { COMPUTER_ORGANIZATION_LESSONS, LESSON_BY_ID } from './registry';
import cacheDirectSteps from './steps/cache-direct.json';
import cacheAssocSteps from './steps/cache-associative.json';
import virtualMemorySteps from './steps/virtual-memory.json';
import instructionFormatsSteps from './steps/instruction-formats.json';
import dramSteps from './steps/dram.json';
import ieee754Steps from './steps/ieee754.json';
import memoryLayoutSteps from './steps/memory-layout.json';
import type { LessonId } from './types';
import { VIDEO_KEYS, videoLinkFor, videoUrl } from './videos';

const STEP_FILES: Record<LessonId, Array<{ id: string; description: string }>> = {
  'cache-direct': cacheDirectSteps,
  'cache-associative': cacheAssocSteps,
  'virtual-memory': virtualMemorySteps,
  'instruction-formats': instructionFormatsSteps,
  dram: dramSteps,
  ieee754: ieee754Steps,
  'memory-layout': memoryLayoutSteps,
};

const BUNDLES = { en, ar, ja, zh } as const;

function lookup(bundle: unknown, key: string): unknown {
  return key.split('.').reduce<unknown>(
    (node, part) => (node && typeof node === 'object'
      ? (node as Record<string, unknown>)[part]
      : undefined),
    bundle,
  );
}

function placeholders(template: string): string[] {
  return [...template.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();
}

function translate(key: string, params?: Record<string, unknown>): string {
  const template = lookup(en, key);
  if (typeof template !== 'string') return key;
  return template.replace(/\{\{(\w+)\}\}/g, (match, name) => (
    params && Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  ));
}

describe('Computer Organization lesson step JSON files', () => {
  it('lists every lesson step in order with its stable id', () => {
    for (const lesson of COMPUTER_ORGANIZATION_LESSONS) {
      const file = STEP_FILES[lesson.id];
      expect(file.map((entry) => entry.id)).toEqual([...lesson.ids]);
    }
  });

  it('describes every step in one non-empty line', () => {
    for (const lesson of COMPUTER_ORGANIZATION_LESSONS) {
      for (const entry of STEP_FILES[lesson.id]) {
        expect(entry.description.length).toBeGreaterThan(10);
        expect(entry.description).not.toContain('\n');
        expect(entry.description).not.toContain('{{');
      }
    }
  });

  it('keeps every msgKey in all four locales with the same placeholders', () => {
    for (const lesson of COMPUTER_ORGANIZATION_LESSONS) {
      for (const step of lesson.steps) {
        const template = lookup(en, step.msgKey);
        expect(typeof template, step.msgKey).toBe('string');
        const needed = placeholders(template as string);
        for (const name of needed) {
          expect(step.msgParams, `${step.msgKey} needs {{${name}}}`).toHaveProperty(name);
        }
        for (const [locale, bundle] of Object.entries(BUNDLES)) {
          const translated = lookup(bundle, step.msgKey);
          expect(typeof translated, `${locale}:${step.msgKey}`).toBe('string');
          expect(placeholders(translated as string), `${locale}:${step.msgKey}`).toEqual(needed);
        }
      }
    }
  });

  it('has a non-empty C snippet for every lesson', () => {
    for (const lesson of COMPUTER_ORGANIZATION_LESSONS) {
      expect(LESSON_CODE[lesson.id].split('\n').length).toBeGreaterThan(5);
    }
  });
});

describe('Watch explanation video links', () => {
  it('builds https://youtu.be/<id>?t=<t> from videos.json', () => {
    for (const key of VIDEO_KEYS) {
      const url = videoLinkFor(key);
      expect(url).toMatch(/^https:\/\/youtu\.be\/[A-Za-z0-9_-]+\?t=\d+$/);
    }
  });

  it('hides the link when a step has no entry', () => {
    expect(videoLinkFor('cache-direct:step-03')).toBeNull();
    expect(videoLinkFor('unknown:step-99')).toBeNull();
    expect(videoUrl(undefined)).toBeNull();
    expect(videoUrl({ youtube_id: '', t: 10 })).toBeNull();
    expect(videoUrl({ youtube_id: 'abc', t: -1 })).toBeNull();
  });

  it('has a page link for every lesson and only valid step keys', () => {
    const knownIds = new Set(COMPUTER_ORGANIZATION_LESSONS.flatMap((lesson) => lesson.ids));
    for (const lesson of COMPUTER_ORGANIZATION_LESSONS) {
      expect(videoLinkFor(`${lesson.id}:page`)).not.toBeNull();
      expect(videoLinkFor(`${lesson.id}:step-01`)).not.toBeNull();
    }
    for (const key of VIDEO_KEYS) {
      if (key.endsWith(':page')) {
        expect(LESSON_BY_ID[key.slice(0, -':page'.length) as LessonId]).toBeDefined();
      } else {
        expect(knownIds.has(key), key).toBe(true);
      }
    }
  });
});

describe('lesson details panel', () => {
  it('builds translated fact rows for every step without leftover keys', () => {
    for (const lesson of COMPUTER_ORGANIZATION_LESSONS) {
      for (const id of lesson.ids) {
        const rows = lessonDetailRows(lesson.id, id, translate as never);
        expect(rows.length).toBeGreaterThan(0);
        for (const row of rows) {
          expect(row.label).not.toContain('labels.');
          expect(row.value).not.toContain('{{');
          expect(row.value.length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('course topic counts', () => {
  it('matches the card counts of Data Structure and Advanced Data Structure', () => {
    expect(dataStructureCourse.topics).toHaveLength(8);
    expect(dataStructureCourse.lessonCount).toBe(8);
    expect(advancedDataStructureCourse.topics).toHaveLength(14);
    expect(advancedDataStructureCourse.lessonCount).toBe(14);
  });

  it('lists the seven new lessons under Computer Organization', () => {
    const ids = computerOrganizationCourse.topics.map((topic) => topic.id);
    for (const lesson of COMPUTER_ORGANIZATION_LESSONS) {
      expect(ids).toContain(lesson.id);
    }
    expect(computerOrganizationCourse.lessonCount).toBe(computerOrganizationCourse.topics.length);
  });
});
