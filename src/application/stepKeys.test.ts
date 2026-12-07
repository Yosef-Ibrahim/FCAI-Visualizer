import { describe, it, expect, beforeAll } from 'vitest';
import i18n from '../i18n/i18n';
import { getAllAlgorithms } from './AlgorithmRegistry';
import {
  compressHuffman,
  compressModifiedHuffman,
  compressAdaptiveHuffman,
} from '../features/compression/engine/huffman';
import { compressArithmetic } from '../features/compression/engine/arithmetic';
import { compressLZ77 } from '../features/compression/engine/lz77';
import { compressLZ78, compressLZW } from '../features/compression/engine/dictionary';
import { compressDPCM, compressLinearPrediction, compressDCT } from '../features/compression/engine/lossy';
import {
  createTable,
  insert as insertHashKey,
  remove as removeHashKey,
  resize as resizeHashTable,
  search as searchHashKey,
} from '../features/hashing/engine/index';
import { buildSuffixTrie, searchSuffixTrie } from '../features/suffix/engine/SuffixTrie';
import { buildSuffixArray, searchSuffixArray } from '../features/suffix/engine/SuffixArray';
import { buildSuffixTree, searchSuffixTree } from '../features/suffix/engine/SuffixTree';
import {
  coalesceAvail,
  compactFile,
  createInitialFileState,
  deleteRecord,
  insertRecord,
  rebuildSecondaryIndex,
  searchPrimaryKey,
  searchSecondaryKey,
  sequentialScan,
  setBinding,
  setRemainderPolicy,
  updateRecord,
} from '../features/file-management/engine/index';

// `npm run i18n:check` compares the locale bundles with each other. It does
// not check the other direction: that the keys the code actually emits exist
// in a bundle. That is what this file covers.
const SAMPLE_TEXT = 'banana bandana';
const SAMPLE_BLOCK = Array.from({ length: 8 }, (_, row) => (
  Array.from({ length: 8 }, (_, column) => 24 + (row * 13) + (column * 7))
));

const compressionSteps = () => [
  ...compressHuffman(SAMPLE_TEXT).steps,
  ...compressModifiedHuffman(SAMPLE_TEXT).steps,
  ...compressAdaptiveHuffman(SAMPLE_TEXT).steps,
  ...compressArithmetic(SAMPLE_TEXT).steps,
  ...compressLZ77(SAMPLE_TEXT).steps,
  ...compressLZ78(SAMPLE_TEXT).steps,
  ...compressLZW(SAMPLE_TEXT).steps,
  ...compressDPCM([10, 12, 9, 15], 2).steps,
  ...compressLinearPrediction([10, 12, 9, 15], { stepSize: 2, coefficients: [0.75, -0.25] }).steps,
  ...compressDCT(SAMPLE_BLOCK, 8).steps,
];

beforeAll(async () => {
  // The locale bundles are loaded lazily by i18next — wait for them, otherwise
  // every lookup would fall back to the raw key.
  await i18n.loadNamespaces(['steps', 'catalog', 'hashing', 'suffix', 'dp', 'greedy', 'scheduling', 'fileManagement']);
});

describe('translation keys used by the algorithms', () => {
  it('resolves every key an algorithm step emits', () => {
    const missing = [];

    for (const algorithm of getAllAlgorithms()) {
      for (const step of algorithm.generateSteps(algorithm.getDefaultInput())) {
        if (!step.msgKey) continue;

        const resolved = String(i18n.t(String(step.msgKey), (step.msgParams ?? {}) as Record<string, unknown>));
        if (resolved === step.msgKey) missing.push(`${algorithm.id}: ${step.msgKey}`);
      }
    }

    expect(missing).toEqual([]);
  });

  it('resolves every key a compression step emits', () => {
    const missing = [];

    for (const step of compressionSteps()) {
      if (!step.msgKey) continue;

      const resolved = String(i18n.t(String(step.msgKey), (step.msgParams ?? {}) as Record<string, unknown>));
      if (resolved === step.msgKey) missing.push(step.msgKey);
    }

    expect(missing).toEqual([]);
  });

  it('resolves every key emitted by hashing and suffix engines', () => {
    const hashSteps = [];
    let hashTable = createTable(7, 'linear');
    for (const key of [10, 17]) {
      const result = insertHashKey(hashTable, key);
      hashTable = result.table;
      hashSteps.push(...result.steps);
    }
    for (const key of [17, 10]) {
      hashSteps.push(...searchHashKey(hashTable, key).steps);
    }
    const removed = removeHashKey(hashTable, 10);
    hashTable = removed.table;
    hashSteps.push(...removed.steps);
    hashSteps.push(...resizeHashTable(hashTable).steps);
    const trieBuilt = buildSuffixTrie('banana');
    const trieSearch = searchSuffixTrie(trieBuilt.root, trieBuilt.textWithSentinel, 'ana');
    const arrBuilt = buildSuffixArray('banana');
    const arrSearch = searchSuffixArray(arrBuilt.textWithSentinel, arrBuilt.sa, 'ana');
    const treeBuilt = buildSuffixTree('banana');
    const treeSearch = searchSuffixTree(treeBuilt.root, treeBuilt.textWithSentinel, 'ana');

    const allSteps = [
      ...hashSteps,
      ...trieBuilt.steps,
      ...trieSearch.steps,
      ...arrBuilt.steps,
      ...arrSearch.steps,
      ...treeBuilt.steps,
      ...treeSearch.steps,
    ];
    const missing = [];

    for (const step of allSteps) {
      if (!step.msgKey) continue;
      const resolved = String(i18n.t(String(step.msgKey), (step.msgParams ?? {}) as Record<string, unknown>));
      if (resolved === step.msgKey) missing.push(step.msgKey);
    }

    expect(missing).toEqual([]);
  });

  it('resolves every key emitted by the file-management engine', () => {
    const fileSteps = [];
    let state = createInitialFileState({ binding: 'late' });

    const del1 = deleteRecord(state, 1);
    fileSteps.push(...del1.steps);
    state = del1.state;

    const del2 = deleteRecord(state, 2);
    fileSteps.push(...del2.steps);
    state = del2.state;

    const insExt = insertRecord(state, { pk: 'RCA1', composer: 'BACH', title: 'Air' });
    fileSteps.push(...insExt.steps);

    const insSliver = insertRecord(state, { pk: 'SLIV1', composer: 'BEETHOVEN', title: 'Symphony No.9' });
    fileSteps.push(...insSliver.steps);

    const insInt = insertRecord(setRemainderPolicy(state, 'internal').state, { pk: 'INT1', composer: 'BACH', title: 'Air' });
    fileSteps.push(...insInt.steps);

    const insEof = insertRecord(createInitialFileState(), { pk: 'EOF1', composer: 'MOZART', title: 'Requiem' });
    fileSteps.push(...insEof.steps);

    const updInPlace = updateRecord(createInitialFileState(), 1, { composer: 'BEETHOVEN', title: 'No. 5' });
    fileSteps.push(...updInPlace.steps);

    const updReloc = updateRecord(createInitialFileState(), 1, { composer: 'BEETHOVEN', title: 'Symphony No. 9 in D minor Op. 125' });
    fileSteps.push(...updReloc.steps);

    fileSteps.push(...searchPrimaryKey(state, 'WAR23699').steps);
    fileSteps.push(...searchPrimaryKey(state, 'MISSING').steps);
    fileSteps.push(...searchSecondaryKey(state, 'BEETHOVEN').steps);
    fileSteps.push(...searchSecondaryKey(state, 'UNKNOWN').steps);
    fileSteps.push(...sequentialScan(state).steps);

    const coal = coalesceAvail(state);
    fileSteps.push(...coal.steps);
    fileSteps.push(...coalesceAvail(createInitialFileState()).steps);
    fileSteps.push(...compactFile(coal.state).steps);
    fileSteps.push(...rebuildSecondaryIndex(state).steps);

    const earlyState = deleteRecord(setBinding(createInitialFileState(), 'early').state, 0).state;
    fileSteps.push(...searchSecondaryKey(earlyState, 'BEETHOVEN').steps);
    fileSteps.push(...compactFile(earlyState).steps);

    const missing = [];
    const uninterpolated = [];
    for (const step of fileSteps) {
      if (step.msgKey) {
        const resolved = String(i18n.t(String(step.msgKey), (step.msgParams ?? {}) as Record<string, unknown>));
        if (resolved === step.msgKey) missing.push(step.msgKey);
        if (String(resolved).includes('{{')) uninterpolated.push(`${step.msgKey}: ${resolved}`);
      }
      if (step.tagKey) {
        const tag = i18n.t(step.tagKey);
        if (tag === step.tagKey) missing.push(step.tagKey);
      }
    }

    expect(missing).toEqual([]);
    expect(uninterpolated).toEqual([]);
  });

  it('interpolates the parameters a step carries', () => {
    const algorithm = getAllAlgorithms().find((candidate) => candidate.id === 'bubble');
    expect(algorithm).toBeDefined();
    const step = algorithm!.generateSteps(algorithm!.getDefaultInput())[0];

    const resolved = String(i18n.t(String(step.msgKey), (step.msgParams ?? {}) as Record<string, unknown>));

    expect(resolved).not.toContain('{{');
  });
});
