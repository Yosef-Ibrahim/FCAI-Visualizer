import { describe, it, expect } from 'vitest';
import {
  CPP_SLOT_ENUM,
  DEFAULT_TABLE_SIZE,
  HASH_CODE_SNIPPETS,
  HASH_OPS,
  HASH_STRATEGIES,
  HASH_TABLE_SIZES,
  MAX_REHASH_CAPACITY,
  SLOT_STATE,
  clear,
  createTable,
  getHashCodeByLang,
  getMetrics,
  getNextRehashCapacity,
  getState,
  hash1,
  hash2,
  insert,
  isPrime,
  loadSample,
  nextPrime,
  parseHashKey,
  prevPrime,
  probeIndex,
  remove,
  resize,
  search,
} from './index';

function assertStepContract(steps: Array<Record<string, unknown>>, expectedStrategy: string) {
  expect(steps.length).toBeGreaterThan(0);
  for (const step of steps) {
    expect(step.kind).toBeTypeOf('string');
    expect(step.phase).toBeTypeOf('string');
    expect(step.formula).toBeTypeOf('string');
    expect(Array.isArray(step.probePath)).toBe(true);
    expect(Array.isArray(step.buckets)).toBe(true);
    expect(step.msg).toBeTruthy();
    expect(step.msgKey).toMatch(/^hashing:steps\./);
    expect(step.metrics).toMatchObject({
      size: expect.any(Number),
      capacity: expect.any(Number),
      loadFactor: expect.any(Number),
      tombstones: expect.any(Number),
      effectiveLoad: expect.any(Number),
      collisions: expect.any(Number),
      probes: expect.any(Number),
    });

    const strategy = String(expectedStrategy ?? step.strategy);
    const stepOp = String(step.op ?? '');
    const op = HASH_OPS.includes(stepOp) ? stepOp : 'insert';
    const snippetsMap = HASH_CODE_SNIPPETS as Record<string, Record<string, Record<string, string[]>>>;
    const codeLines = step.codeLines as Record<string, number>;
    for (const lang of ['js', 'python', 'cpp']) {
      const snippet = snippetsMap[strategy][op][lang];
      const line = codeLines[lang];
      expect(Number.isInteger(line)).toBe(true);
      expect(line).toBeGreaterThanOrEqual(0);
      expect(line).toBeLessThan(snippet.length);
    }
  }
}

describe('HashTable math & key validation helpers', () => {
  it('computes prime helpers accurately', () => {
    expect(isPrime(1)).toBe(false);
    expect(isPrime(2)).toBe(true);
    expect(isPrime(7)).toBe(true);
    expect(isPrime(9)).toBe(false);
    expect(isPrime(37)).toBe(true);

    expect(prevPrime(7)).toBe(5);
    expect(prevPrime(11)).toBe(7);
    expect(prevPrime(13)).toBe(11);
    expect(prevPrime(17)).toBe(13);
    expect(prevPrime(19)).toBe(17);

    expect(nextPrime(14)).toBe(17);
    expect(nextPrime(22)).toBe(23);
    expect(nextPrime(26)).toBe(29);
    expect(nextPrime(34)).toBe(37);

    expect(getNextRehashCapacity(7)).toBe(17);
    expect(getNextRehashCapacity(11)).toBe(23);
    expect(getNextRehashCapacity(13)).toBe(29);
    expect(getNextRehashCapacity(17)).toBe(37);
    expect(getNextRehashCapacity(19)).toBe(MAX_REHASH_CAPACITY);
    expect(getNextRehashCapacity(37)).toBe(MAX_REHASH_CAPACITY);
  });

  it('computes negative-safe h1 and non-zero h2 across all prime capacities', () => {
    for (const m of HASH_TABLE_SIZES) {
      const r = prevPrime(m);
      for (const k of [-100, -m, -1, 0, 1, m, 23, 99]) {
        const h1Val = hash1(k, m);
        expect(h1Val).toBeGreaterThanOrEqual(0);
        expect(h1Val).toBeLessThan(m);
        expect(Object.is(h1Val, -0)).toBe(false);

        const h2Val = hash2(k, m);
        expect(h2Val).toBeGreaterThanOrEqual(1);
        expect(h2Val).toBeLessThanOrEqual(r);
      }
    }

    expect(hash1(-1, 7)).toBe(6);
    expect(hash1(-7, 7)).toBe(0);
    expect(hash1(23, 7)).toBe(2);
    expect(probeIndex('linear', 6, 7, 1)).toBe(0);
    expect(probeIndex('quadratic', 3, 7, 2)).toBe(0);
    expect(probeIndex('double', 10, 7, 1)).toBe((3 + hash2(10, 7)) % 7);
  });

  it('strictly validates integer keys via parseHashKey', () => {
    expect(parseHashKey(0)).toEqual({ ok: true, value: 0 });
    expect(parseHashKey('0')).toEqual({ ok: true, value: 0 });
    expect(parseHashKey(' 0 ')).toEqual({ ok: true, value: 0 });
    expect(parseHashKey(-0)).toEqual({ ok: true, value: 0 });
    expect(parseHashKey('-0')).toEqual({ ok: true, value: 0 });
    expect(parseHashKey(-42)).toEqual({ ok: true, value: -42 });
    expect(parseHashKey('-42')).toEqual({ ok: true, value: -42 });
    expect(parseHashKey('+15')).toEqual({ ok: true, value: 15 });

    for (const bad of ['', '   ', null, undefined, NaN, Infinity, -Infinity, 3.14, '3.14', '12px', 'abc', true, false, {}]) {
      const res = parseHashKey(bad);
      expect(res.ok).toBe(false);
      if ('errorKey' in res) expect(res.errorKey).toMatch(/^hashing:errors\./);
    }
  });
});

describe('probe sequences', () => {
  it('walks linear probing with a step of one', () => {
    const m = 7;
    const expected = [3, 4, 5, 6, 0, 1, 2];
    const actual = Array.from({ length: m }, (_, i) => probeIndex('linear', 10, m, i));
    expect(actual).toEqual(expected);
  });

  it('walks quadratic probing with i²', () => {
    const m = 7;
    expect(Array.from({ length: 4 }, (_, i) => probeIndex('quadratic', 10, m, i)))
      .toEqual([3, 4, 0, 5]);
    expect(new Set(Array.from({ length: 4 }, (_, i) => probeIndex('quadratic', 10, m, i))).size).toBe(4);

    const m11 = 11;
    expect(Array.from({ length: 4 }, (_, i) => probeIndex('quadratic', 10, m11, i)))
      .toEqual([10, 0, 3, 8]);
  });

  it('walks double hashing with h2 as the step', () => {
    const m = 7;
    expect(Array.from({ length: m }, (_, i) => probeIndex('double', 10, m, i)))
      .toEqual([3, 1, 6, 4, 2, 0, 5]);

    const m11 = 11;
    expect(Array.from({ length: m11 }, (_, i) => probeIndex('double', 10, m11, i)))
      .toEqual([10, 3, 7, 0, 4, 8, 1, 5, 9, 2, 6]);
  });
});

describe('HASH_CODE_SNIPPETS coverage', () => {
  it('provides distinct JS, Python, and idiomatic C++ snippets for every strategy and op', () => {
    for (const strategy of HASH_STRATEGIES) {
      for (const op of HASH_OPS) {
        const entry = (HASH_CODE_SNIPPETS as Record<string, Record<string, Record<string, string[]>>>)[strategy][op];
        expect(entry).toBeDefined();
        expect(entry.js.length).toBeGreaterThan(3);
        expect(entry.python.length).toBeGreaterThan(3);
        expect(entry.cpp.length).toBeGreaterThan(5);

        const cppText = entry.cpp.join('\n');
        const jsText = entry.js.join('\n');
        const pyText = entry.python.join('\n');

        expect(cppText).not.toBe(jsText);
        expect(cppText).not.toBe(pyText);
        expect(cppText).toContain('#include <vector>');
        if (strategy === 'chaining') {
          expect(cppText).toContain('#include <list>');
        } else {
          expect(cppText).toContain(CPP_SLOT_ENUM);
        }

        const joined = getHashCodeByLang(strategy, op);
        expect(joined.cpp).toBe(cppText);
      }
    }
  });

  it('declares the C++ slot enum once per open-addressing listing', () => {
    for (const strategy of ['linear', 'quadratic', 'double']) {
      for (const op of HASH_OPS) {
        const cpp = (HASH_CODE_SNIPPETS as Record<string, Record<string, Record<string, string[]>>>)[strategy][op].cpp.join('\n');
        expect(cpp.split(CPP_SLOT_ENUM)).toHaveLength(2);
      }
    }
  });

  it('generates strategy listings from shared fragments plus a small diff', () => {
    const linear = HASH_CODE_SNIPPETS.linear.insert.js;
    const quadratic = HASH_CODE_SNIPPETS.quadratic.insert.js;
    const double = HASH_CODE_SNIPPETS.double.insert.js;

    const differing = (a: string[], b: string[]) => a.reduce((count, text, index) => count + (text === b[index] ? 0 : 1), 0);

    // Linear vs quadratic differ only in the probe formula line.
    expect(differing(linear, quadratic)).toBe(1);
    // Double hashing also swaps the visited-set line for the h2 computation.
    expect(differing(linear, double)).toBe(2);
  });
});

describe('HashTable — Separate Chaining', () => {
  it('inserts colliding keys, prevents duplicates, searches, and physically unlinks on delete', () => {
    let table = createTable(7, 'chaining');

    const r1 = insert(table, 10); // bucket 3
    table = r1.table;
    const r2 = insert(table, 17); // bucket 3 (collision)
    table = r2.table;
    const r3 = insert(table, 0); // bucket 0 (explicit 0)
    table = r3.table;
    const r4 = insert(table, -4); // ((-4 % 7) + 7) % 7 = 3
    table = r4.table;

    expect(r1.ok && r1.inserted).toBe(true);
    expect(r2.ok && r2.inserted).toBe(true);
    expect(r3.ok && r3.inserted).toBe(true);
    expect(r4.ok && r4.inserted).toBe(true);
    assertStepContract(r1.steps, 'chaining');
    assertStepContract(r2.steps, 'chaining');

    const state = getState(table);
    expect(state.buckets[3].chain).toEqual([10, 17, -4]);
    expect(state.buckets[0].chain).toEqual([0]);
    expect(getMetrics(table).size).toBe(4);
    expect(getMetrics(table).tombstones).toBe(0);

    const dup = insert(table, 17);
    expect(dup.ok).toBe(true);
    expect(dup.inserted).toBe(false);
    expect(dup.duplicate).toBe(true);
    expect(dup.steps.at(-1)?.kind).toBe('duplicate');
    assertStepContract(dup.steps, 'chaining');

    const found = search(table, -4);
    expect(found.ok && found.found).toBe(true);
    expect(found.index).toBe(3);
    assertStepContract(found.steps, 'chaining');

    const miss = search(table, 99);
    expect(miss.ok).toBe(true);
    expect(miss.found).toBe(false);
    assertStepContract(miss.steps, 'chaining');

    const del = remove(table, 17);
    table = del.table;
    expect(del.ok && del.deleted).toBe(true);
    expect(getState(table).buckets[3].chain).toEqual([10, -4]);
    expect(getMetrics(table).tombstones).toBe(0);
    expect(search(table, 17).found).toBe(false);
    expect(search(table, -4).found).toBe(true);
    assertStepContract(del.steps, 'chaining');

    const delMiss = remove(table, 17);
    expect(delMiss.ok).toBe(true);
    expect(delMiss.deleted).toBe(false);
    assertStepContract(delMiss.steps, 'chaining');
  });
});

describe('HashTable — Open Addressing (Linear, Quadratic, Double)', () => {
  it('handles tombstones accurately during search, duplicate detection, and reuse (linear)', () => {
    let table = createTable(7, 'linear');

    table = insert(table, 7).table;  // slot 0
    table = insert(table, 14).table; // slot 1
    table = insert(table, 21).table; // slot 2

    const del = remove(table, 14);
    table = del.table;
    expect(del.ok && del.deleted).toBe(true);
    expect(del.steps.at(-1)?.kind).toBe('delete');
    expect(getState(table).buckets[1].state).toBe(SLOT_STATE.DELETED);
    expect(getMetrics(table).tombstones).toBe(1);
    expect(getMetrics(table).size).toBe(2);
    assertStepContract(del.steps, 'linear');

    const s21 = search(table, 21);
    expect(s21.ok && s21.found).toBe(true);
    expect(s21.index).toBe(2);
    expect(s21.steps.some((st) => st.kind === 'tombstone')).toBe(true);
    assertStepContract(s21.steps, 'linear');

    const dup21 = insert(table, 21);
    expect(dup21.ok).toBe(true);
    expect(dup21.inserted).toBe(false);
    expect(dup21.duplicate).toBe(true);
    expect(getState(table).buckets[1].state).toBe(SLOT_STATE.DELETED);
    expect(getMetrics(table).size).toBe(2);
    assertStepContract(dup21.steps, 'linear');

    const ins28 = insert(table, 28);
    table = ins28.table;
    expect(ins28.ok && ins28.inserted).toBe(true);
    expect(ins28.index).toBe(1);
    expect(ins28.reusedTombstone).toBe(true);
    expect(getState(table).buckets[1].state).toBe(SLOT_STATE.OCCUPIED);
    expect(getState(table).buckets[1].key).toBe(28);
    expect(getMetrics(table).tombstones).toBe(0);
    assertStepContract(ins28.steps, 'linear');
  });

  it('reuses a tombstone even when the table has 0 EMPTY slots remaining', () => {
    let table = createTable(7, 'linear');
    for (let k = 0; k < 7; k += 1) {
      const result = insert(table, k);
      expect(result.inserted).toBe(true);
      table = result.table;
    }

    table = remove(table, 3).table;
    expect(getMetrics(table).tombstones).toBe(1);

    const res = insert(table, 10);
    expect(res.ok && res.inserted).toBe(true);
    expect(res.index).toBe(3);
    expect(res.reusedTombstone).toBe(true);
    expect(getMetrics(res.table).size).toBe(7);
    expect(getMetrics(res.table).tombstones).toBe(0);
    assertStepContract(res.steps, 'linear');
  });

  it('cleanly terminates with a narrated full-table step when linear table is completely full', () => {
    let table = createTable(7, 'linear');
    for (let k = 0; k < 7; k += 1) {
      table = insert(table, k).table;
    }

    const fullRes = insert(table, 99);
    expect(fullRes.ok).toBe(false);
    expect(fullRes.reason).toBe('full');
    expect(fullRes.errorKey).toBe('hashing:errors.tableFull');
    expect(fullRes.steps.at(-1)?.kind).toBe('full');
    assertStepContract(fullRes.steps, 'linear');
  });

  it('detects quadratic probing cycle cleanly without infinite loop', () => {
    let table = createTable(7, 'quadratic');
    const r0 = insert(table, 0);
    expect(r0.index).toBe(0);
    table = r0.table;
    const r7 = insert(table, 7);
    expect(r7.index).toBe(1);
    table = r7.table;
    const r14 = insert(table, 14);
    expect(r14.index).toBe(4);
    table = r14.table;
    const r21 = insert(table, 21);
    expect(r21.index).toBe(2);
    table = r21.table;

    const cycleRes = insert(table, 28);
    expect(cycleRes.ok).toBe(false);
    expect(cycleRes.reason).toBe('cycle');
    expect(cycleRes.errorKey).toBe('hashing:errors.probeCycle');
    expect(cycleRes.steps.at(-1)?.kind).toBe('cycle');
    assertStepContract(cycleRes.steps, 'quadratic');

    const searchRes = search(table, 28);
    expect(searchRes.ok).toBe(true);
    expect(searchRes.found).toBe(false);
    assertStepContract(searchRes.steps, 'quadratic');
  });

  it('supports double hashing insert, search, delete, and full-table detection', () => {
    let table = createTable(7, 'double');
    const r10 = insert(table, 10);
    expect(r10.index).toBe(3);
    table = r10.table;
    const r17 = insert(table, 17);
    expect(r17.index).toBe(6); // (3 + 3) % 7 = 6
    table = r17.table;
    const r24 = insert(table, 24);
    expect(r24.index).toBe(4); // (3 + 1) % 7 = 4
    table = r24.table;
    const r3 = insert(table, 3);
    expect(r3.index).toBe(5);  // (3 + 2) % 7 = 5
    table = r3.table;

    expect(search(table, 3).found).toBe(true);
    expect(search(table, 3).index).toBe(5);

    const del = remove(table, 17);
    table = del.table;
    expect(del.deleted).toBe(true);
    expect(getState(table).buckets[6].state).toBe(SLOT_STATE.DELETED);
    expect(search(table, 3).found).toBe(true);
    assertStepContract(del.steps, 'double');

    let ht2 = createTable(7, 'double');
    for (let k = 1; k <= 7; k += 1) {
      const result = insert(ht2, k * 7);
      expect(result.inserted).toBe(true);
      ht2 = result.table;
    }
    const fullRes = insert(ht2, 70);
    expect(fullRes.ok).toBe(false);
    expect(fullRes.reason).toBe('full');
    assertStepContract(fullRes.steps, 'double');
  });
});

describe('HashTable — Resize, Sample, Clear & Snapshot Immutability', () => {
  it('rehashes to next prime >= 2m, preserves all active keys, and purges tombstones', () => {
    for (const strategy of HASH_STRATEGIES) {
      let table = createTable(DEFAULT_TABLE_SIZE, strategy);
      for (const k of [10, 17, -5, 0, 24]) {
        table = insert(table, k).table;
      }
      table = remove(table, 17).table;

      const expectedKeys = [10, -5, 0, 24];
      const rehashRes = resize(table);

      expect(rehashRes.ok).toBe(true);
      expect(rehashRes.oldCapacity).toBe(7);
      expect(rehashRes.newCapacity).toBe(17);
      expect(rehashRes.rehashedCount).toBe(expectedKeys.length);
      expect(getMetrics(rehashRes.table).capacity).toBe(17);
      expect(getMetrics(rehashRes.table).tombstones).toBe(0);
      expect(getMetrics(rehashRes.table).size).toBe(expectedKeys.length);
      assertStepContract(rehashRes.steps, strategy);

      for (const k of expectedKeys) {
        expect(search(rehashRes.table, k).found).toBe(true);
      }
      expect(search(rehashRes.table, 17).found).toBe(false);
    }
  });

  it('reports load factor and effective load including tombstones', () => {
    let table = createTable(7, 'linear');
    for (const key of [0, 7, 14]) {
      table = insert(table, key).table;
    }
    expect(getMetrics(table).loadFactor).toBeCloseTo(3 / 7, 10);

    table = remove(table, 7).table;
    const metrics = getMetrics(table);
    expect(metrics.size).toBe(2);
    expect(metrics.tombstones).toBe(1);
    expect(metrics.loadFactor).toBeCloseTo(2 / 7, 10);
    expect(metrics.effectiveLoad).toBeCloseTo(3 / 7, 10);
  });

  it('loads sample cleanly across all strategies and prime table sizes, then clears', () => {
    for (const strategy of HASH_STRATEGIES) {
      for (const capacity of HASH_TABLE_SIZES) {
        const table = createTable(capacity, strategy);
        const sample = loadSample(table);
        expect(sample.ok).toBe(true);
        expect(getMetrics(sample.table).size).toBe(sample.keys.length);
        assertStepContract(sample.steps, strategy);

        const cleared = clear(sample.table);
        expect(cleared.ok).toBe(true);
        expect(getMetrics(cleared.table).size).toBe(0);
        expect(getMetrics(cleared.table).tombstones).toBe(0);
        assertStepContract(cleared.steps, strategy);
      }
    }
  });

  it('emits immutable step snapshots that do not change after later mutations', () => {
    let table = createTable(7, 'linear');
    const r1 = insert(table, 10);
    const snap1 = structuredClone(r1.steps[r1.steps.length - 1]);

    table = r1.table;
    table = insert(table, 17).table;
    table = remove(table, 10).table;
    resize(table);

    expect(r1.steps[r1.steps.length - 1]).toEqual(snap1);
  });

  it('never mutates the input table', () => {
    const table = createTable(7, 'linear');
    const before = structuredClone(table);
    insert(table, 10);
    expect(table).toEqual(before);
  });

  it('rejects invalid inputs on insert, search, and remove without mutating state', () => {
    let table = createTable(7, 'linear');
    table = insert(table, 5).table;
    const before = getState(table);

    for (const op of [insert, search, remove]) {
      const res = op(table, '');
      expect(res.ok).toBe(false);
      expect(res.steps).toEqual([]);
      expect(res.errorKey).toBe('hashing:errors.emptyKey');
    }

    expect(getState(table)).toEqual(before);
  });
});
