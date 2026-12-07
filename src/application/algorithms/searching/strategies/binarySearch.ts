// @ts-check

/** @typedef {import('./linearSearch.js').SearchingStep} SearchingStep */

/**
 * Pure Binary Search strategy — O(log n).
 * Ensures the working copy is sorted before halving the search window.
 *
 * @param {readonly number[]} input
 * @param {number} target
 * @returns {SearchingStep[]}
 */
export function binarySearchStrategy(input: number[], target: number) {
  const a = [...input].sort((x, y) => x - y);
  const n = a.length;
  /** @type {SearchingStep[]} */
  const steps = [];
  /** @type {number[]} */
  const scanned: number[] = [];

  steps.push({
    arr: [...a],
    target,
    current: [],
    scanned: [],
    lo: 0,
    hi: n - 1,
    mid: -1,
    found: null,
    foundIdx: -1,
    msg: `Binary Search: target = ${target}. Array is sorted: [${a.join(', ')}]`,
    msgKey: 'steps:searching.binary.intro',
    msgParams: { target, list: a.join(', ') },
    codeLine: 0,
    codeLines: { js: 0, python: 0, cpp: 0, java: 0, csharp: 0 },
  });

  let lo = 0;
  let hi = n - 1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;

    steps.push({
      arr: [...a],
      target,
      current: [mid],
      scanned: [...scanned],
      lo,
      hi,
      mid,
      found: null,
      foundIdx: -1,
      msg: `lo=${lo}  hi=${hi}  mid=${mid}  a[mid]=${a[mid]}`,
      msgKey: 'steps:searching.binary.window',
      msgParams: { lo, hi, mid, am: a[mid] },
      codeLine: 2,
      codeLines: { js: 2, python: 2, cpp: 2, java: 2, csharp: 2 },
    });

    if (a[mid] === target) {
      steps.push({
        arr: [...a],
        target,
        current: [mid],
        scanned: [...scanned],
        lo,
        hi,
        mid,
        found: true,
        foundIdx: mid,
        msg: `✅ a[${mid}] = ${a[mid]} = target. Found at index ${mid}!`,
        msgKey: 'steps:searching.binary.found',
        msgParams: { mid, am: a[mid] },
        codeLine: 3,
        codeLines: { js: 3, python: 3, cpp: 3, java: 3, csharp: 3 },
      });
      return steps;
    }

    if (a[mid] < target) {
      for (let k = lo; k <= mid; k++) scanned.push(k);
      steps.push({
        arr: [...a],
        target,
        current: [],
        scanned: [...scanned],
        lo: mid + 1,
        hi,
        mid,
        found: null,
        foundIdx: -1,
        msg: `a[${mid}]=${a[mid]} < ${target} → search RIGHT half [${mid + 1}..${hi}]`,
        msgKey: 'steps:searching.binary.goRight',
        msgParams: { mid, am: a[mid], target, from: mid + 1, to: hi },
        codeLine: 5,
        codeLines: { js: 5, python: 5, cpp: 5, java: 5, csharp: 5 },
      });
      lo = mid + 1;
    } else {
      for (let k = mid; k <= hi; k++) scanned.push(k);
      steps.push({
        arr: [...a],
        target,
        current: [],
        scanned: [...scanned],
        lo,
        hi: mid - 1,
        mid,
        found: null,
        foundIdx: -1,
        msg: `a[${mid}]=${a[mid]} > ${target} → search LEFT half [${lo}..${mid - 1}]`,
        msgKey: 'steps:searching.binary.goLeft',
        msgParams: { mid, am: a[mid], target, from: lo, to: mid - 1 },
        codeLine: 6,
        codeLines: { js: 6, python: 6, cpp: 6, java: 6, csharp: 6 },
      });
      hi = mid - 1;
    }
  }

  steps.push({
    arr: [...a],
    target,
    current: [],
    scanned: Array.from({ length: n }, (_, k) => k),
    lo,
    hi,
    mid: -1,
    found: false,
    foundIdx: -1,
    msg: `❌ lo(${lo}) > hi(${hi}): search space exhausted. ${target} not found.`,
    msgKey: 'steps:searching.binary.exhausted',
    msgParams: { lo, hi, target },
    codeLine: 8,
    codeLines: { js: 8, python: 7, cpp: 7, java: 7, csharp: 7 },
  });

  return steps;
}
