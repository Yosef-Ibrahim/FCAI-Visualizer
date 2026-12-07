// @ts-check

/** @typedef {import('./linearSearch.js').SearchingStep} SearchingStep */

/**
 * Pure Jump Search strategy — O(√n).
 * Ensures the working copy is sorted, jumps by √n, then linear-scans the block.
 *
 * @param {readonly number[]} input
 * @param {number} target
 * @returns {SearchingStep[]}
 */
export function jumpSearchStrategy(input: number[], target: number) {
    const a = [...input].sort((x, y) => x - y);
    const n = a.length;
    const step = Math.floor(Math.sqrt(n));
    /** @type {SearchingStep[]} */
    const steps = [];
    /** @type {number[]} */
    const scanned: number[] = [];

    steps.push({
        arr: [...a],
        target,
        current: [],
        scanned: [],
        blockStart: 0,
        blockEnd: Math.min(step, n) - 1,
        scanIdx: -1,
        phase: 'jump',
        found: null,
        foundIdx: -1,
        msg: `Jump Search: target=${target}, n=${n}, step=√${n}≈${step}. Array: [${a.join(', ')}]`,
        msgKey: 'steps:searching.jump.intro',
        msgParams: { target, n, step, list: a.join(', ') },
        codeLine: 0,
        codeLines: { js: 0, python: 1, cpp: 1, java: 0, csharp: 0 },
    });

    let prev = 0;
    let curr = step;

    while (curr < n && a[curr] <= target) {
        steps.push({
            arr: [...a],
            target,
            current: [curr],
            scanned: [...scanned],
            blockStart: prev,
            blockEnd: Math.min(curr, n - 1),
            scanIdx: -1,
            phase: 'jump',
            found: null,
            foundIdx: -1,
            msg: `Jump: a[${curr}]=${a[curr]} ≤ ${target} → jump forward. Block [${prev}..${curr}] cleared.`,
            msgKey: 'steps:searching.jump.jump',
            msgParams: { i: curr, a: a[curr], target, from: prev, to: curr },
            codeLine: 4,
            codeLines: { js: 4, python: 5, cpp: 3, java: 4, csharp: 4 },
        });
        for (let k = prev; k <= curr; k++) scanned.push(k);
        prev = curr;
        curr = Math.min(curr + step, n);
    }

    const blockEnd = Math.min(curr, n) - 1;

    steps.push({
        arr: [...a],
        target,
        current: [],
        scanned: [...scanned],
        blockStart: prev,
        blockEnd,
        scanIdx: prev,
        phase: 'linear',
        found: null,
        foundIdx: -1,
        msg: `a[${Math.min(curr, n) - 1}]=${a[Math.min(curr, n) - 1]} > ${target} (or end). Linear scan in block [${prev}..${blockEnd}].`,
        msgKey: 'steps:searching.jump.scanBlock',
        msgParams: { i: Math.min(curr, n) - 1, a: a[Math.min(curr, n) - 1], target, from: prev, to: blockEnd },
        codeLine: 7,
        codeLines: { js: 7, python: 7, cpp: 4, java: 7, csharp: 7 },
    });

    for (let i = prev; i <= blockEnd; i++) {
        steps.push({
            arr: [...a],
            target,
            current: [i],
            scanned: [...scanned],
            blockStart: prev,
            blockEnd,
            scanIdx: i,
            phase: 'linear',
            found: null,
            foundIdx: -1,
            msg: `Linear scan: a[${i}]=${a[i]}  ${a[i] === target ? '→ Match! ✅' : `≠ ${target}`}`,
            msgKey: a[i] === target ? 'steps:searching.jump.scanMatch' : 'steps:searching.jump.scanMiss',
            msgParams: { i, a: a[i], target },
            codeLine: 8,
            codeLines: { js: 8, python: 8, cpp: 5, java: 8, csharp: 8 },
        });

        if (a[i] === target) {
            steps.push({
                arr: [...a],
                target,
                current: [i],
                scanned: [...scanned],
                blockStart: prev,
                blockEnd,
                scanIdx: i,
                phase: 'linear',
                found: true,
                foundIdx: i,
                msg: `✅ Found ${target} at index ${i}!`,
                msgKey: 'steps:searching.found',
                msgParams: { target, i },
                codeLine: 8,
                codeLines: { js: 8, python: 8, cpp: 5, java: 8, csharp: 8 },
            });
            return steps;
        }
        scanned.push(i);
    }

    steps.push({
        arr: [...a],
        target,
        current: [],
        scanned: [...scanned],
        blockStart: prev,
        blockEnd,
        scanIdx: -1,
        phase: 'done',
        found: false,
        foundIdx: -1,
        msg: `❌ ${target} not found in block [${prev}..${blockEnd}]. Not in array.`,
        msgKey: 'steps:searching.jump.notFoundBlock',
        msgParams: { target, from: prev, to: blockEnd },
        codeLine: 10,
        codeLines: { js: 10, python: 9, cpp: 6, java: 9, csharp: 9 },
    });

    return steps;
}
