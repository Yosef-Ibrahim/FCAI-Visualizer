import { describe, expect, it } from 'vitest';
import {
  FIELD_MODES,
  FILE_CODE_LANGS,
  coalesceAvail,
  compactFile,
  createInitialFileState,
  deleteRecord,
  formatTombstone,
  getAvailChain,
  getFileListing,
  insertRecord,
  rebuildSecondaryIndex,
  searchPrimaryKey,
  searchSecondaryKey,
  sequentialScan,
  setBinding,
  setFieldMode,
  setFitStrategy,
  setRemainderPolicy,
  updateRecord,
} from './index';

function assertStepContract(steps: import('./unifiedFileEngine').FileStep[]) {
  expect(steps.length).toBeGreaterThan(0);
  for (const step of steps) {
    expect(typeof step.msgKey).toBe('string');
    expect(step.msgKey.startsWith('fileManagement:steps.')).toBe(true);
    expect(typeof step.tagKey).toBe('string');
    expect(typeof step.msg).toBe('string');
    expect(step.msg.length).toBeGreaterThan(0);

    const listing = getFileListing(step.op);
    for (const lang of FILE_CODE_LANGS) {
      const line = (step.codeLines as Record<string, number>)[lang];
      expect(Number.isInteger(line)).toBe(true);
      expect(line).toBeGreaterThanOrEqual(0);
      expect(line).toBeLessThan((listing as unknown as Record<string, string[]>)[lang].length);
    }
  }
}

describe('file-management pure engine', () => {
  it('compiles exact byte tape and remaps AVAIL pointers across all 4 field modes', () => {
    let state = createInitialFileState();
    const del1 = deleteRecord(state, 1);
    const del2 = deleteRecord(del1.state, 3);
    state = del2.state;

    for (const mode of FIELD_MODES) {
      const next = setFieldMode(state, mode).state;
      expect(next.fieldMode).toBe(mode);
      expect(next.tape.length).toBe(next.metrics.totalBytes);
      expect(next.metrics.deletedCount).toBe(2);

      // Every live slot matches its Primary Index byte offset
      for (const entry of next.primaryIndex) {
        const slot = next.slots.find((s) => s.pk === entry.pk);
        expect(slot?.offset).toBe(entry.offset);
      }

      // AVAIL chain still connects both deleted slots using their new offsets
      const chain = getAvailChain(next);
      expect(chain.length).toBe(2);
      expect(next.availHeader).toBe(chain[0].offset);

      // Tape starts deleted slots with `*`
      for (const node of chain) {
        expect(next.tape[node.offset].ch).toBe('*');
        expect(next.tape[node.offset].kind).toBe('star');
      }
      state = next;
    }
  });

  it('deletes in place with * tombstone, DIRTY->SYNCED transition, ioOffsets, and late vs early semantics', () => {
    const initial = createInitialFileState({ binding: 'late' });
    const snapshotBefore = JSON.stringify(initial);
    const res = deleteRecord(initial, 1); // ANG3795 (BEETHOVEN)

    // Immutability
    expect(JSON.stringify(initial)).toBe(snapshotBefore);
    assertStepContract(res.steps);
    expect(res.steps).toHaveLength(3);
    expect(res.steps[1].syncOk).toBe(false);
    expect(res.steps[1].ioOffsets.length).toBeGreaterThan(0);
    expect(res.steps[2].syncOk).toBe(true);

    const deletedSlot = res.state.slots[1];
    expect(deletedSlot.deleted).toBe(true);
    expect(res.state.availHeader).toBe(deletedSlot.offset);
    expect(res.state.primaryIndex.some((p) => p.pk === 'ANG3795')).toBe(false);

    // Tape carries `*next|size|` at the slot offset
    const mark = formatTombstone(deletedSlot.nextAvail, deletedSlot.size);
    const tapeSlice = res.state.tape
      .slice(deletedSlot.offset, deletedSlot.offset + mark.length)
      .map((c) => c.ch)
      .join('');
    expect(tapeSlice).toBe(mark);

    // Late binding retains stale Label ID node; Early binding purges it
    expect(res.state.labelList.some((n) => n.pk === 'ANG3795')).toBe(true);

    const earlyInitial = createInitialFileState({ binding: 'early' });
    const earlyRes = deleteRecord(earlyInitial, 1);
    expect(earlyRes.state.labelList.some((n) => n.pk === 'ANG3795')).toBe(false);
  });

  it('respects First-Fit, Best-Fit, Worst-Fit and External vs Tiny-Sliver vs Internal remainder policies', () => {
    // Delete row 2 (WAR23699|COREA|Touchstone| = 26B) and row 1 (ANG3795|BEETHOVEN|Symphony No. 9| = 33B)
    let base = createInitialFileState();
    base = deleteRecord(base, 2).state; // 26B hole
    base = deleteRecord(base, 1).state; // 33B hole (LIFO head under first-fit)

    const smallRecord = { pk: 'S1', composer: 'BACH', title: 'Air' }; // 12B

    // First-Fit picks LIFO head (row 1, 33B) and splits remainder onto AVAIL
    const ff = insertRecord(base, smallRecord);
    assertStepContract(ff.steps);
    expect(ff.state.slots[1].pk).toBe('S1');
    expect(ff.state.slots[2].deleted).toBe(true); // split external remainder hole!
    expect(ff.state.slots[2].size).toBe(33 - 12);

    // Best-Fit orders ascending (26B before 33B), so it reclaims the 26B hole first
    const bestBase = setFitStrategy(base, 'best-fit').state;
    const bf = insertRecord(bestBase, smallRecord);
    expect(bf.state.slots.find((s) => s.pk === 'S1')?.offset).toBe(base.slots[2].offset);

    // Worst-Fit orders descending (33B before 26B), so it reclaims the 33B hole first
    const worstBase = setFitStrategy(base, 'worst-fit').state;
    const wf = insertRecord(worstBase, smallRecord);
    expect(wf.state.slots.find((s) => s.pk === 'S1')?.offset).toBe(base.slots[1].offset);

    // Internal policy absorbs remainder as internalWaste instead of splitting
    const intBase = setRemainderPolicy(base, 'internal').state;
    const internalRes = insertRecord(intBase, smallRecord);
    const reclaimed = internalRes.state.slots.find((s) => s.pk === 'S1');
    expect(reclaimed?.internalWaste).toBe(33 - 12);
    expect(internalRes.state.metrics.deletedCount).toBe(1);

    // Tiny sliver (< min tombstone header) under External policy is absorbed as internal padding
    const nearlyExact = { pk: 'NEAR1', composer: 'BEETHOVEN', title: 'Symphony No.9' }; // 30B into 33B hole -> 3B rem
    const sliverRes = insertRecord(base, nearlyExact);
    assertStepContract(sliverRes.steps);
    const sliverSlot = sliverRes.state.slots.find((s) => s.pk === 'NEAR1');
    expect(sliverSlot?.internalWaste).toBe(3);
    expect(sliverRes.steps.some((s) => s.msgKey === 'fileManagement:steps.insertTinyRemainder')).toBe(true);

    // Duplicate PK rejected cleanly
    const dup = insertRecord(base, { pk: 'LON2312', composer: 'PROKOFIEV', title: 'Dup' });
    expect(dup.errorKey).toBe('fileManagement:errors.duplicatePk');
    expect(dup.steps).toEqual([]);
  });

  it('updates in place when shrinking/equal and relocates via AVAIL when growing', () => {
    const initial = createInitialFileState({ binding: 'late' });
    const origOffset = initial.slots[1].offset;

    // In-place update (shorter title)
    const inPlace = updateRecord(initial, 1, { composer: 'BEETHOVEN', title: 'No. 5' });
    assertStepContract(inPlace.steps);
    expect(inPlace.state.slots[1].offset).toBe(origOffset);
    expect(inPlace.state.slots[1].internalWaste).toBeGreaterThan(0);
    expect(inPlace.state.primaryIndex.find((p) => p.pk === 'ANG3795')?.offset).toBe(origOffset);

    // Grow & relocate (much longer title)
    const labelBefore = JSON.stringify(initial.labelList);
    const grown = updateRecord(initial, 1, {
      composer: 'BEETHOVEN',
      title: 'Symphony No. 9 in D minor Op. 125 Choral',
    });
    assertStepContract(grown.steps);
    expect(grown.state.slots[1].deleted).toBe(true);
    const movedSlot = grown.state.slots.find((s) => !s.deleted && s.pk === 'ANG3795');
    expect(movedSlot?.offset).toBeGreaterThan(origOffset);
    expect(grown.state.primaryIndex.find((p) => p.pk === 'ANG3795')?.offset).toBe(movedSlot?.offset);
    // Late binding: Label ID List remained unchanged!
    expect(JSON.stringify(grown.state.labelList)).toBe(labelBefore);
  });

  it('traces binary search on Primary Index and Late vs Early Secondary Index lookups', () => {
    let state = createInitialFileState({ binding: 'late' });

    const pkHit = searchPrimaryKey(state, 'WAR23699');
    assertStepContract(pkHit.steps);
    expect(pkHit.steps.some((s) => s.binarySearch !== null)).toBe(true);
    expect(pkHit.steps[pkHit.steps.length - 1].ioOffsets.length).toBeGreaterThan(0);

    const pkMiss = searchPrimaryKey(state, 'MISSING99');
    assertStepContract(pkMiss.steps);
    expect(pkMiss.steps[pkMiss.steps.length - 1].msgKey).toBe('fileManagement:steps.searchPkMiss');

    // Delete one BEETHOVEN record under Late Binding -> Secondary lookup blocks stale PK
    state = deleteRecord(state, 1).state; // ANG3795 deleted; DG18807 still live
    const secLate = searchSecondaryKey(state, 'BEETHOVEN');
    assertStepContract(secLate.steps);
    expect(secLate.steps.some((s) => s.msgKey === 'fileManagement:steps.searchSecLateBlocked')).toBe(true);
    expect(secLate.steps[secLate.steps.length - 1].hlSlotOffsets).toHaveLength(1);

    // Rebuild secondary purges the stale node
    const rebuilt = rebuildSecondaryIndex(state);
    assertStepContract(rebuilt.steps);
    expect(rebuilt.state.labelList.some((n) => n.pk === 'ANG3795')).toBe(false);

    // Early binding jumps directly to Data File without Primary Index verification step
    const earlyState = setBinding(rebuilt.state, 'early').state;
    const secEarly = searchSecondaryKey(earlyState, 'BEETHOVEN');
    assertStepContract(secEarly.steps);
    expect(secEarly.steps[secEarly.steps.length - 1].msgKey).toBe('fileManagement:steps.searchSecEarlyDirect');
  });

  it('runs sequential scan, adjacent hole coalescing, and full compaction', () => {
    let state = createInitialFileState({ binding: 'late' });
    state = deleteRecord(state, 1).state;
    state = deleteRecord(state, 2).state; // adjacent to row 1!

    const scan = sequentialScan(state);
    assertStepContract(scan.steps);
    expect(scan.steps).toHaveLength(state.slots.length);
    expect(scan.steps.filter((s) => s.msgKey === 'fileManagement:steps.scanSkip')).toHaveLength(2);

    const coalesced = coalesceAvail(state);
    assertStepContract(coalesced.steps);
    expect(coalesced.state.metrics.deletedCount).toBe(1);
    expect(coalesced.state.metrics.freeBytes).toBe(state.metrics.freeBytes);

    // Compact removes all holes, sets AVAIL=-1, keeps Late-bound Secondary valid
    const compactedLate = compactFile(coalesced.state);
    assertStepContract(compactedLate.steps);
    expect(compactedLate.state.availHeader).toBe(-1);
    expect(compactedLate.state.metrics.deletedCount).toBe(0);
    expect(compactedLate.state.metrics.internalWaste).toBe(0);
    expect(compactedLate.steps[1].msgKey).toBe('fileManagement:steps.compactDoneLate');

    // Early binding compaction rewrites @offset references
    let early = createInitialFileState({ binding: 'early' });
    early = deleteRecord(early, 0).state;
    const compactedEarly = compactFile(early);
    assertStepContract(compactedEarly.steps);
    expect(compactedEarly.steps[1].msgKey).toBe('fileManagement:steps.compactDoneEarly');
    for (const node of compactedEarly.state.labelList) {
      const slot = compactedEarly.state.slots.find((s) => s.pk === node.pk);
      expect(node.ref).toBe(`@${slot?.offset}`);
    }
  });
});
