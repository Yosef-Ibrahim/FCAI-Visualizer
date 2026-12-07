import type { SortingStep } from './bubbleSort';

interface MergeNode {
  id: number;
  l: number;
  r: number;
  depth: number;
  values: Array<number | null>;
  state: string;
}

/** @typedef {import('./bubbleSort.js').SortingStep} SortingStep */

/**
 * Pure Merge Sort strategy.
 * Generates immutable playback frames with merge-tree snapshots.
 *
 * @param {readonly number[]} input
 * @returns {SortingStep[]}
 */
export function mergeSortStrategy(input: readonly number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const orig = [...input];
  const n = orig.length;
  const work = [...orig];

  let nextId = 0;
  /** @type {Map<number, { id: number, l: number, r: number, depth: number, values: Array<number | null>, state: string }>} */
  const allNodes = new Map<number, MergeNode>();

  /**
   * @param {number} l
   * @param {number} r
   * @param {number} depth
   */
  function makeNode(l: number, r: number, depth: number): MergeNode {
    const id = nextId++;
    const nd = { id, l, r, depth, values: work.slice(l, r + 1), state: 'idle' };
    allNodes.set(id, nd);
    return nd;
  }

  /** @type {Set<number>} */
  const visible = new Set<number>();

  /**
   * @param {string} phase
   * @param {string} msg
   * @param {Record<string, any>} [extra]
   */
  function snap(phase: string, msg: string, extra: { compareL?: number; compareR?: number; placedParentIdx?: number; placedSourceIdx?: number; activeId?: number; msgKey?: string; msgParams?: Record<string, string | number>; codeLine?: number; codeLines?: Record<string, number> | null } = {}) {
    const rows = [...visible].map((id) => {
      const nd = allNodes.get(id);
      return { ...nd, values: [...(nd ? nd.values : [])] };
    });
    steps.push({
      mergeTree: true,
      phase,
      rows,
      arr: [...work],
      compareL: extra.compareL ?? -1,
      compareR: extra.compareR ?? -1,
      placedParentIdx: extra.placedParentIdx ?? -1,
      placedSourceIdx: extra.placedSourceIdx ?? -1,
      activeId: extra.activeId ?? -1,
      msg,
      msgKey: extra.msgKey,
      msgParams: extra.msgParams,
      codeLine: extra.codeLine || 0,
      codeLines: extra.codeLines || null,
    });
  }

  const root = makeNode(0, n - 1, 0);
  visible.add(root.id);
  snap('split', `Merge Sort: array [${orig.join(', ')}]. Will split left-first.`, {
    activeId: root.id,
    msgKey: 'steps:sorting.merge.intro',
    msgParams: { list: orig.join(', ') },
    codeLine: 10,
    codeLines: { cpp: 10, python: 10, java: 10, csharp: 10 },
  });

  /**
   * @param {{ id: number, l: number, r: number, depth: number, values: Array<number | null>, state: string }} nd
   */
  function recurse(nd: MergeNode): void {
    const { l, r, id } = nd;
    if (l >= r) {
      nd.state = 'sorted';
      nd.values = [work[l]];
      snap('split', `[${work[l]}] — single element, already sorted.`, {
        activeId: id,
        msgKey: 'steps:sorting.merge.single',
        msgParams: { value: work[l] },
        codeLine: 10,
        codeLines: { cpp: 10, python: 10, java: 10, csharp: 10 },
      });
      return;
    }

    const m = (l + r) >> 1;
    const lnd = makeNode(l, m, nd.depth + 1);
    const rnd = makeNode(m + 1, r, nd.depth + 1);
    nd.state = 'idle';
    visible.add(lnd.id);
    snap('split', `Split [${work.slice(l, r + 1).join(', ')}] → left [${work.slice(l, m + 1).join(', ')}]`, {
      activeId: lnd.id,
      msgKey: 'steps:sorting.merge.splitLeft',
      msgParams: { list: work.slice(l, r + 1).join(', '), left: work.slice(l, m + 1).join(', ') },
      codeLine: 10,
      codeLines: { cpp: 10, python: 10, java: 10, csharp: 10 },
    });
    recurse(lnd);

    visible.add(rnd.id);
    snap('split', `Now split right half [${work.slice(m + 1, r + 1).join(', ')}]`, {
      activeId: rnd.id,
      msgKey: 'steps:sorting.merge.splitRight',
      msgParams: { list: work.slice(m + 1, r + 1).join(', ') },
      codeLine: 10,
      codeLines: { cpp: 10, python: 10, java: 10, csharp: 10 },
    });
    recurse(rnd);

    nd.state = 'merging';
    nd.values = new Array(r - l + 1).fill(null);
    snap('merge', `Merging [${lnd.values.join(', ')}] + [${rnd.values.join(', ')}]`, {
      activeId: id,
      msgKey: 'steps:sorting.merge.merging',
      msgParams: { left: lnd.values.join(', '), right: rnd.values.join(', ') },
      codeLine: 11,
      codeLines: { cpp: 11, python: 11, java: 11, csharp: 11 },
    });

    const Lv = ([...lnd.values] as number[]);
    const Rv = ([...rnd.values] as number[]);
    let i = 0;
    let j = 0;
    let k = 0;

    while (i < Lv.length && j < Rv.length) {
      snap('merge', `Compare ${Lv[i]} vs ${Rv[j]}`, {
        activeId: id,
        msgKey: 'steps:sorting.merge.comparePair',
        msgParams: { x: Lv[i], y: Rv[j] },
        compareL: l + i,
        compareR: m + 1 + j,
        codeLine: 3,
        codeLines: { cpp: 3, python: 3, java: 3, csharp: 3 },
      });
      const fromLeft = Lv[i] <= Rv[j];
      const sourceIdx = fromLeft ? l + i : m + 1 + j;
      const winner = fromLeft ? Lv[i++] : Rv[j++];
      work[l + k] = winner;
      nd.values[k] = winner;
      snap('merge', `Place ${winner} → merged[${k}]`, {
        activeId: id,
        msgKey: 'steps:sorting.merge.placeWinner',
        msgParams: { value: winner, pos: k },
        placedParentIdx: l + k,
        placedSourceIdx: sourceIdx,
        codeLine: 4,
        codeLines: { cpp: 4, python: 4, java: 4, csharp: 4 },
      });
      k++;
    }

    while (i < Lv.length) {
      work[l + k] = Lv[i];
      nd.values[k] = Lv[i];
      snap('merge', `Copy left remainder: ${Lv[i]}`, {
        activeId: id,
        msgKey: 'steps:sorting.merge.copyLeft',
        msgParams: { value: Lv[i] },
        placedParentIdx: l + k,
        placedSourceIdx: l + i,
        codeLine: 5,
        codeLines: { cpp: 5, python: 5, java: 5, csharp: 5 },
      });
      i++;
      k++;
    }

    while (j < Rv.length) {
      work[l + k] = Rv[j];
      nd.values[k] = Rv[j];
      snap('merge', `Copy right remainder: ${Rv[j]}`, {
        activeId: id,
        msgKey: 'steps:sorting.merge.copyRight',
        msgParams: { value: Rv[j] },
        placedParentIdx: l + k,
        placedSourceIdx: m + 1 + j,
        codeLine: 6,
        codeLines: { cpp: 6, python: 6, java: 6, csharp: 6 },
      });
      j++;
      k++;
    }

    nd.state = 'sorted';
    visible.delete(lnd.id);
    visible.delete(rnd.id);
    snap('merge', `Merged → [${nd.values.join(', ')}]`, {
      activeId: id,
      msgKey: 'steps:sorting.merge.merged',
      msgParams: { list: nd.values.join(', ') },
      codeLine: 11,
      codeLines: { cpp: 11, python: 11, java: 11, csharp: 11 },
    });
  }

  recurse(root);

  root.state = 'sorted';
  snap('done', `✅ Array sorted! [${work.join(', ')}]`, {
    activeId: root.id,
    msgKey: 'steps:sorting.doneList',
    msgParams: { list: work.join(', ') },
    codeLine: -1,
  });

  const last = steps[steps.length - 1];
  last.arr = [...work];
  last.sorted = Array.from({ length: n }, (_, k) => k);
  return steps;
}
