// @ts-check

/**
 * @typedef {Object} SearchingStep
 * @property {number[]} arr Array snapshot at the current step.
 * @property {number} target Target value being searched for.
 * @property {number[]} current Currently inspected index (0 or 1 element).
 * @property {number[]} scanned Indices already checked and ruled out.
 * @property {boolean | null} found `true` when found, `false` when exhausted, `null` in progress.
 * @property {number} foundIdx Index where target was found, or `-1`.
 * @property {number} [lo] Lower bound index (Binary Search).
 * @property {number} [hi] Upper bound index (Binary Search).
 * @property {number} [mid] Midpoint index (Binary Search).
 * @property {number} [blockStart] Block start index (Jump Search).
 * @property {number} [blockEnd] Block end index (Jump Search).
 * @property {number} [scanIdx] Linear scan pointer inside block (Jump Search).
 * @property {string} [phase] Phase identifier (Jump Search).
 * @property {string} msg Human-readable narration string.
 * @property {string} [msgKey] i18n translation key.
 * @property {Record<string, string | number>} [msgParams] i18n interpolation parameters.
 * @property {number} codeLine Legacy 0-based active line index.
 * @property {Record<string, number>} [codeLines] Language-keyed 0-based active line indices.
 */

/**
 * Pure Linear Search strategy — O(n).
 *
 * @param {readonly number[]} input
 * @param {number} target
 * @returns {SearchingStep[]}
 */
export function linearSearchStrategy(input: number[], target: number) {
    const a = [...input];
    const n = a.length;
    /** @type {SearchingStep[]} */
    const steps = [];
    /** @type {number[]} */
    const scanned: number[] = [];

    steps.push({
        arr: [...a],
        target,
        current: [],
        scanned: [...scanned],
        found: null,
        foundIdx: -1,
        msg: `Linear Search: looking for ${target} in [${a.join(', ')}]`,
        msgKey: 'steps:searching.linear.intro',
        msgParams: { target, list: a.join(', ') },
        codeLine: 0,
        codeLines: { js: 0, python: 0, cpp: 0, java: 0, csharp: 0 },
    });

    for (let i = 0; i < n; i++) {
        steps.push({
            arr: [...a],
            target,
            current: [i],
            scanned: [...scanned],
            found: null,
            foundIdx: -1,
            msg: `Check a[${i}] = ${a[i]}  ${a[i] === target ? '→ Match! ✅' : `≠ ${target}`}`,
            msgKey: a[i] === target ? 'steps:searching.linear.checkMatch' : 'steps:searching.linear.checkMiss',
            msgParams: { i, a: a[i], target },
            codeLine: 2,
            codeLines: { js: 2, python: 2, cpp: 2, java: 1, csharp: 1 },
        });

        if (a[i] === target) {
            steps.push({
                arr: [...a],
                target,
                current: [i],
                scanned: [...scanned],
                found: true,
                foundIdx: i,
                msg: `✅ Found ${target} at index ${i}!`,
                msgKey: 'steps:searching.found',
                msgParams: { target, i },
                codeLine: 3,
                codeLines: { js: 3, python: 3, cpp: 3, java: 2, csharp: 2 },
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
        found: false,
        foundIdx: -1,
        msg: `❌ ${target} not found in array.`,
        msgKey: 'steps:searching.linear.notFound',
        msgParams: { target },
        codeLine: 6,
        codeLines: { js: 6, python: 4, cpp: 3, java: 3, csharp: 3 },
    });

    return steps;
}
