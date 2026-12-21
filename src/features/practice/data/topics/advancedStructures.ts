// ── Practice bank: newer advanced structures ───────────────────────────────
// Interval tree, range tree, kd tree, disjoint sets and bloom filter. The
// computed questions reuse the feature engines so every numeric answer is
// derived, not transcribed.

import { buildKd, queryKd } from '../../../advanced-structures/engine/kdTree';
import { buildRange, queryRange } from '../../../advanced-structures/engine/rangeTree';
import { runDisjointSets } from '../../../advanced-structures/engine/disjointSets';
import { runBloomFilter } from '../../../advanced-structures/engine/bloomFilter';
import type { Point, Rect } from '../../../advanced-structures/engine/shared';
import { conceptBatch, makeRng, mcq, randInt, uniqueBy } from '../core';

export const ADVANCED_PRACTICE_TOPIC_IDS = [
  'interval-tree',
  'range-tree',
  'kd-tree',
  'disjoint-sets',
  'bloom-filter',
] as const;

type Rand = () => number;
type Interval = [number, number];

const pointText = (points: readonly Point[]): string => `[${points.map((point) => `(${point[0]},${point[1]})`).join(', ')}]`;

const overlaps = (left: Interval, right: Interval): boolean => left[0] <= right[1] && right[0] <= left[1];

function randomPoints(rand: Rand, count: number): Point[] {
  const seen = new Set<string>();
  const points: Point[] = [];
  let guard = 0;
  while (points.length < count && guard < 300) {
    guard += 1;
    const point: Point = [randInt(rand, 1, 8), randInt(rand, 1, 8)];
    const key = `${point[0]},${point[1]}`;
    if (seen.has(key)) continue;
    seen.add(key);
    points.push(point);
  }
  return points;
}

function randomRect(rand: Rand): Rect {
  const x1 = randInt(rand, 0, 7);
  const x2 = randInt(rand, x1, 8);
  const y1 = randInt(rand, 0, 7);
  const y2 = randInt(rand, y1, 8);
  return [x1, x2, y1, y2];
}

// ── Interval tree ──────────────────────────────────────────────────────────

const INTERVAL_CONCEPTS = [
  { lvl: 'easy', q: 'When do two closed intervals [a, b] and [c, d] overlap?', a: 'When a ≤ d and c ≤ b', d: ['When a ≤ c and b ≤ d', 'When a = c and b = d', 'When a + b = c + d'], e: 'Neither interval can end before the other starts.' },
  { lvl: 'easy', q: 'What extra value does an interval-tree node store beside its interval?', a: 'The maximum end point of its subtree', d: ['The number of leaves below it', 'The sum of its end points', 'The minimum start point of its left child only'], e: 'The augmented max-end value lets a search skip subtrees.' },
  { lvl: 'easy', q: 'What is stored in the maxEnd field of a leaf holding [start, end]?', a: 'end', d: ['start', 'start + end', '0'], e: 'A leaf has no children, so its maxEnd is its own end point.' },
  { lvl: 'easy', q: 'How is the maxEnd of an internal interval-tree node computed?', a: 'max(own end, left maxEnd, right maxEnd)', d: ['max(left maxEnd, right maxEnd)', 'own end only', 'min(left maxEnd, right maxEnd)'], e: 'It spans every interval in its subtree.' },
  { lvl: 'easy', q: 'When may an interval-tree search skip a subtree completely?', a: 'When the subtree maxEnd is smaller than the query start', d: ['When the subtree root starts before the query', 'When the subtree has more than one node', 'When the query interval is wider than the node interval'], e: 'No interval in that subtree can reach the query start.' },
  { lvl: 'easy', q: 'What does an interval tree store?', a: 'Intervals with an augmented max end point', d: ['Only single numbers', 'Only strings', 'Points with two coordinates'], e: 'Each node holds one interval plus the subtree max end.' },
  { lvl: 'medium', q: 'What is the search time for reporting all k intervals that overlap a query interval?', a: 'O(log n + k)', d: ['O(n)', 'O(k log n)', 'O(log n)'], e: 'A balanced tree adds O(log n) traversal on top of the k reported results.' },
  { lvl: 'medium', q: 'Why do rotations in a balanced interval tree recompute maxEnd?', a: 'The subtree membership changes after a rotation', d: ['Rotations change the interval values', 'Rotations delete intervals', 'maxEnd is random'], e: 'Every node whose children change must refresh its augmentation.' },
  { lvl: 'medium', q: 'What height does an AVL-based interval tree keep?', a: 'O(log n)', d: ['O(n)', 'O(1)', 'O(n log n)'], e: 'AVL rotations keep the height logarithmic so the O(log n) search bound holds.' },
  { lvl: 'medium', q: 'In an interval tree ordered by start point, where do intervals with larger starts go?', a: 'In the right subtree', d: ['In the left subtree', 'At the root', 'In the maxEnd field'], e: 'The in-order sequence sorts intervals by start point.' },
  { lvl: 'medium', q: 'Which condition guarantees that the left subtree of a node can contain an overlapping interval?', a: 'left.maxEnd ≥ query.start', d: ['left.maxEnd ≤ query.start', 'left.maxEnd > node.end', 'left.maxEnd = 0'], e: 'If the maximum end in the left subtree reaches the query start, an overlap is possible.' },
  { lvl: 'medium', q: 'How many rotations can one AVL insertion need at most?', a: '2', d: ['1', '3', 'O(log n)'], e: 'One single or one double rotation restores AVL balance.' },
  { lvl: 'medium', q: 'What is the worst-case number of rotations for one AVL deletion?', a: 'O(log n)', d: ['1', '2', '0'], e: 'Every ancestor on the path may need a rotation.' },
  { lvl: 'medium', q: 'What does an interval tree return when several stored intervals overlap the query?', a: 'All of them, or the first one if the search stops early', d: ['Only the longest interval', 'Only the interval with the largest end', 'None'], e: 'The search can report all overlaps or stop at the first match.' },
  { lvl: 'medium', q: 'Which value makes interval-tree search different from an ordinary BST search on start points?', a: 'The subtree maxEnd', d: ['The node colour', 'The number of keys', 'The parent pointer'], e: 'The augmented max end decides whether a subtree can be pruned.' },
  { lvl: 'medium', q: 'Which tree shapes can support the interval-tree augmentation?', a: 'AVL, red-black, or an unbalanced BST all can', d: ['Only a binary heap', 'Only a trie', 'Only a B-tree'], e: 'The augmentation does not depend on the balancing scheme.' },
  { lvl: 'medium', q: 'Why does an unbalanced interval tree lose the fast query guarantee?', a: 'Its height can become O(n)', d: ['maxEnd becomes negative', 'Intervals become unsorted', 'It cannot store end points'], e: 'The search cost includes the height of the tree.' },
  { lvl: 'medium', q: 'An interval tree node holds [4, 9], its left subtree has maxEnd 12 and its right subtree has maxEnd 7. What is the node maxEnd?', a: '12', d: ['9', '7', '16'], e: 'max(9, 12, 7) = 12.' },
  { lvl: 'medium', q: 'An interval tree node holds [2, 5], its left subtree has maxEnd 3 and its right subtree has maxEnd 4. What is the node maxEnd?', a: '5', d: ['4', '3', '7'], e: 'max(5, 3, 4) = 5, the own end point wins.' },
  { lvl: 'medium', q: 'Do intervals [1, 4] and [4, 9] overlap?', a: 'Yes, at the point 4', d: ['No', 'Only if both are open', 'Only if one is empty'], e: 'Both intervals contain 4.' },
  { lvl: 'medium', q: 'Do intervals [1, 3] and [4, 8] overlap?', a: 'No', d: ['Yes, at 3', 'Yes, at 4', 'They overlap everywhere'], e: '3 < 4, so they share no point.' },
  { lvl: 'medium', q: 'What happens to the maxEnd of ancestors after inserting a larger interval?', a: 'It grows to include the new end point', d: ['It stays the same always', 'It shrinks', 'It becomes the new node start'], e: 'Each ancestor folds the child maxEnd into its own.' },
  { lvl: 'medium', q: 'When an interval-tree search enters a node, which children can it still visit?', a: 'Any child whose maxEnd reaches the query start', d: ['Only the left child', 'Only the right child', 'Never any child'], e: 'Each child is pruned only when its maxEnd is too small.' },
  { lvl: 'hard', q: 'What is the total time of an interval-tree search that finds k overlapping intervals in a balanced tree?', a: 'O(log n + k)', d: ['O(k log n)', 'O(log² n)', 'O(n − k)'], e: 'Traversal during pruning costs O(log n) and each reported interval costs O(1).' },
  { lvl: 'hard', q: 'In an AVL interval tree with n nodes, what is the space cost?', a: 'O(n)', d: ['O(n log n)', 'O(log n)', 'O(n²)'], e: 'Every node stores one interval, pointers, and one extra number.' },
  { lvl: 'hard', q: 'Why is the interval tree described as an augmented search tree?', a: 'It adds a subtree summary (maxEnd) to a normal search tree', d: ['It extends a trie with words', 'It stores hashes with each key', 'It keeps two trees per interval'], e: 'The augmentation supports overlap-based pruning.' },
  { lvl: 'hard', q: 'A node has maxEnd 10 and query interval [11, 15]. What does the search do?', a: 'Skips the whole subtree', d: ['Visits both children', 'Reports every interval in the subtree', 'Restarts from the root'], e: 'Every interval in the subtree ends before 11.' },
  { lvl: 'hard', q: 'After deleting an interval, what must happen to maxEnd values on the path to the root?', a: 'They are recomputed from the children', d: ['They stay unchanged', 'They are set to zero', 'They become the root start'], e: 'Removing an interval can decrease the subtree maximum.' },
  { lvl: 'hard', q: 'What is the in-order sequence of an interval tree ordered by start point?', a: 'Intervals sorted by start point', d: ['Intervals sorted by end point', 'Intervals sorted by length', 'Intervals sorted by maxEnd'], e: 'The BST order uses the start point as the key.' },
];

function buildIntervalTreeQuestions(rand: Rand) {
  const TOPIC = 'interval-tree';
  const qs: Array<ReturnType<typeof mcq>> = [];

  for (let i = 0; i < 40; i += 1) {
    const first: Interval = [randInt(rand, 0, 15), randInt(rand, 4, 22)];
    const second: Interval = [randInt(rand, 0, 15), randInt(rand, 4, 22)];
    const answer = overlaps(first, second) ? 'Yes' : 'No';
    qs.push(mcq({
      id: `it-overlap-${i}`,
      topic: TOPIC,
      subtopic: 'interval-tree',
      difficulty: i < 20 ? 'easy' : 'medium',
      question: `Do the closed intervals [${first[0]}, ${first[1]}] and [${second[0]}, ${second[1]}] overlap?`,
      correct: answer,
      distractors: [answer === 'Yes' ? 'No' : 'Yes', 'Only at an open endpoint', 'Only if the starts are equal'],
      explanation: `They overlap when start ≤ other end on both sides: ${first[0]} ≤ ${second[1]} and ${second[0]} ≤ ${first[1]} is ${answer.toLowerCase()}.`,
    }, rand));
  }

  for (let i = 0; i < 40; i += 1) {
    const start = randInt(rand, 1, 10);
    const end = start + randInt(rand, 1, 8);
    const leftMax = randInt(rand, 2, 20);
    const rightMax = randInt(rand, 2, 20);
    const answer = Math.max(end, leftMax, rightMax);
    qs.push(mcq({
      id: `it-max-${i}`,
      topic: TOPIC,
      subtopic: 'interval-tree',
      difficulty: 'medium',
      question: `An interval-tree node stores [${start}, ${end}]. Its left subtree has maxEnd ${leftMax} and its right subtree has maxEnd ${rightMax}. What maxEnd does the node store?`,
      correct: `${answer}`,
      distractors: [`${end}`, `${Math.max(leftMax, rightMax)}`, `${Math.min(leftMax, rightMax)}`],
      explanation: `maxEnd = max(${end}, ${leftMax}, ${rightMax}) = ${answer}.`,
    }, rand));
  }

  for (let i = 0; i < 30; i += 1) {
    const subtreeMax = randInt(rand, 2, 20);
    const queryStart = randInt(rand, 1, 20);
    const possible = subtreeMax >= queryStart;
    qs.push(mcq({
      id: `it-prune-${i}`,
      topic: TOPIC,
      subtopic: 'interval-tree',
      difficulty: 'hard',
      question: `In an interval tree, the left subtree of a node has maxEnd ${subtreeMax}. A query interval starts at ${queryStart}. Can the left subtree contain an interval that overlaps the query?`,
      correct: possible ? 'Yes' : 'No',
      distractors: [possible ? 'No' : 'Yes', 'Only if the query ends before the node starts', 'Only if the subtree is empty'],
      explanation: `${subtreeMax} ${possible ? '≥' : '<'} ${queryStart}, so an overlap in the left subtree is ${possible ? 'possible' : 'impossible'}.`,
    }, rand));
  }

  for (let i = 0; i < 40; i += 1) {
    const stored: Interval[] = Array.from({ length: 4 }, () => [randInt(rand, 0, 10), 0] as Interval).map((entry) => [entry[0], entry[0] + randInt(rand, 1, 7)] as Interval);
    const query: Interval = [randInt(rand, 0, 10), 0] as Interval;
    query[1] = query[0] + randInt(rand, 2, 7);
    const count = stored.filter((interval) => overlaps(interval, query)).length;
    const summary = stored.map((interval) => `[${interval[0]}, ${interval[1]}]`).join(', ');
    qs.push(mcq({
      id: `it-count-a-${i}`,
      topic: TOPIC,
      subtopic: 'interval-tree',
      difficulty: 'medium',
      question: `An interval tree stores ${summary}. How many of these intervals overlap the query [${query[0]}, ${query[1]}]?`,
      correct: `${count}`,
      distractors: [`${count + 1}`, `${Math.max(0, count - 1)}`, '4'],
      explanation: `An interval [a, b] overlaps [${query[0]}, ${query[1]}] when a ≤ ${query[1]} and ${query[0]} ≤ b; ${count} of the four do.`,
    }, rand));
  }

  for (let i = 0; i < 40; i += 1) {
    const stored: Interval[] = Array.from({ length: 5 }, () => {
      const start = randInt(rand, 1, 12);
      return [start, start + randInt(rand, 1, 6)] as Interval;
    });
    const queryStart = randInt(rand, 1, 12);
    const query: Interval = [queryStart, queryStart + randInt(rand, 1, 6)];
    const count = stored.filter((interval) => overlaps(interval, query)).length;
    const summary = stored.map((interval) => `[${interval[0]}, ${interval[1]}]`).join(', ');
    qs.push(mcq({
      id: `it-count-b-${i}`,
      topic: TOPIC,
      subtopic: 'interval-tree',
      difficulty: 'hard',
      question: `A balanced interval tree stores ${summary}. A query reports every interval overlapping [${query[0]}, ${query[1]}]. How many intervals are reported?`,
      correct: `${count}`,
      distractors: [`${count + 1}`, `${Math.max(0, count - 1)}`, '5'],
      explanation: `Check a ≤ ${query[1]} and ${query[0]} ≤ b for each interval: ${count} overlap.`,
    }, rand));
  }

  return [...qs, ...conceptBatch({ topic: TOPIC, prefix: 'it', concepts: INTERVAL_CONCEPTS, rand, subtopic: 'interval-tree' })];
}

// ── Range tree ─────────────────────────────────────────────────────────────

const RANGE_CONCEPTS = [
  { lvl: 'easy', q: 'Where are the input points stored in a static 2d range tree?', a: 'In the leaves of the x-tree', d: ['In the internal nodes only', 'In a hash table', 'In the y-lists only'], e: 'Internal nodes guide the x search; the points themselves sit in the leaves.' },
  { lvl: 'easy', q: 'Besides its children, what does every node of a range tree store?', a: 'Its x interval, a key, and a y-sorted list of its points', d: ['Only a hash of its points', 'Only its height', 'Only a parent pointer'], e: 'The y-list and x interval make range queries possible.' },
  { lvl: 'easy', q: 'How is the y-list of a range-tree node ordered?', a: 'By y coordinate ascending', d: ['By x coordinate ascending', 'By insertion time', 'By interval length'], e: 'Binary search on y needs the list sorted by y.' },
  { lvl: 'easy', q: 'What is the key stored at an internal node of a range tree?', a: 'The smallest x in its right subtree', d: ['The largest x in its left subtree', 'The median y of its subtree', 'The number of leaves below it'], e: 'The key separates the left and right x ranges.' },
  { lvl: 'easy', q: 'What does a canonical node of a range-tree x-decomposition mean?', a: 'A node whose x interval is fully inside the query x range', d: ['A node with no children', 'A node whose maxEnd is largest', 'Any node visited during the search'], e: 'No further descent is needed inside a canonical node.' },
  { lvl: 'easy', q: 'How is the y range of a canonical node handled after the x decomposition?', a: 'Two binary searches bound the y range in its y-list', d: ['A linear scan of the whole y-list', 'A second x decomposition', 'Sorting the y-list again'], e: 'The y-list is already sorted, so binary search finds the slice.' },
  { lvl: 'easy', q: 'Can a static 2d range tree answer a rectangle query directly?', a: 'Yes, it is built for 2d orthogonal range queries', d: ['No, it only stores numbers', 'Only for 1d intervals', 'Only if the points are sorted by y'], e: 'The x-tree plus y-lists target 2d rectangles.' },
  { lvl: 'easy', q: 'What is the space cost of a 2d range tree with n points?', a: 'O(n log n)', d: ['O(n)', 'O(log n)', 'O(n²)'], e: 'Every level contributes n points across the y-lists.' },
  { lvl: 'medium', q: 'What is the query time of a balanced 2d range tree reporting k points?', a: 'O(log² n + k)', d: ['O(log n + k)', 'O(√n + k)', 'O(n)'], e: 'O(log n) canonical nodes each cost O(log n) for the y binary searches.' },
  { lvl: 'medium', q: 'What is the build time of a balanced 2d range tree?', a: 'O(n log n)', d: ['O(n)', 'O(n²)', 'O(log n)'], e: 'Sorting by x and merging y-lists at every level costs O(n log n).' },
  { lvl: 'medium', q: 'How many canonical nodes can one x-range produce in a balanced range tree?', a: 'O(log n)', d: ['O(n)', 'O(n log n)', 'Exactly 2'], e: 'At most two nodes per level are taken canonically.' },
  { lvl: 'medium', q: 'Why does a range tree store a separate y-list at each node instead of one global list?', a: 'Each canonical node then filters only its own subtree', d: ['To store more points', 'To avoid sorting by x', 'To support deletions'], e: 'The subtree y-list keeps the y search inside the canonical x range.' },
  { lvl: 'medium', q: 'Which structure answers a 2d rectangle query with O(√n + k) time using O(n) space?', a: 'Kd tree', d: ['Range tree', 'Suffix tree', 'Bloom filter'], e: 'The kd tree trades query time for linear space.' },
  { lvl: 'medium', q: 'Why is the range tree described as static?', a: 'It is built once for a fixed point set', d: ['It cannot answer queries', 'It stores no points', 'It only supports integer points'], e: 'Updates would need rebuilding many y-lists.' },
  { lvl: 'medium', q: 'What happens when a node x interval lies completely outside the query x range?', a: 'The whole subtree is skipped', d: ['Its y-list is searched', 'Its children are both visited', 'The query restarts at the root'], e: 'No point in that subtree can satisfy the x range.' },
  { lvl: 'medium', q: 'What does the root of a range tree span?', a: 'The full x range from the smallest to the largest x', d: ['Only its own point', 'The y range of the query', 'Only the left half of the points'], e: 'Every point is inside the root subtree.' },
  { lvl: 'medium', q: 'In a 1d range query using a balanced BST, what is a simple way to report keys in [lo, hi]?', a: 'Find lo, then follow successors until passing hi', d: ['Scan the whole tree in pre-order', 'Delete keys until reaching lo', 'Rotate the tree at hi'], e: 'Successor stepping visits the path plus the reported keys in O(log n + k).' },
  { lvl: 'medium', q: 'How many points are in the y-list of a range-tree leaf?', a: '1', d: ['0', '2', 'Depends on the height'], e: 'The leaf stores exactly one point.' },
  { lvl: 'medium', q: 'What is the height of a balanced range tree with n leaves?', a: 'O(log n)', d: ['O(n)', 'O(√n)', 'O(1)'], e: 'The x-tree is balanced over the n sorted points.' },
  { lvl: 'medium', q: 'In an orthogonal 2d range tree, the query rectangle is {[xlo, xhi], [ylo, yhi]}. Which coordinates are binary-searched?', a: 'y, inside each canonical node y-list', d: ['x, inside each leaf', 'Both x and y inside one list', 'Neither, a linear scan is used'], e: 'x picks the canonical nodes; y is filtered by two binary searches per list.' },
  { lvl: 'medium', q: 'What does the key of an internal range-tree node mean for its left subtree?', a: 'Every point there has x smaller than the key', d: ['Every point there has y smaller than the key', 'Every point there has x larger than the key', 'It stores the average y'], e: 'The key is the smallest x of the right subtree, so all left points are below it.' },
  { lvl: 'medium', q: 'Why would a single red-black tree on x not answer 2d rectangle queries well?', a: 'It does not filter the y dimension inside the x range', d: ['It cannot store numbers', 'It needs O(n²) space', 'It only works for strings'], e: 'The y-lists are what make the second dimension fast.' },
  { lvl: 'hard', q: 'What is the total cost of the x-decomposition plus all y binary searches for k reported points?', a: 'O(log² n + k)', d: ['O(log n + k)', 'O(k log n)', 'O(n log n)'], e: 'O(log n) canonical nodes × O(log n) each, plus k reported points.' },
  { lvl: 'hard', q: 'How is the y-list of an internal range-tree node produced efficiently?', a: 'Merging the y-lists of its two children', d: ['Sorting the subtree points from scratch', 'Hashing the points', 'Copying the parent list'], e: 'Bottom-up merging keeps the build at O(n log n).' },
  { lvl: 'hard', q: 'What is the relation between the number of leaves and the number of nodes in a full binary range tree with n points?', a: 'n leaves and n − 1 internal nodes', d: ['n leaves and n internal nodes', '2n leaves and n nodes', 'n nodes in total'], e: 'A full binary tree with n leaves has n − 1 internal nodes, so 2n − 1 nodes in total.' },
  { lvl: 'hard', q: 'Which part of the range tree makes the space O(n log n)?', a: 'The y-lists copied at every level', d: ['The parent pointers', 'The x keys', 'The query rectangle'], e: 'Each point appears in one y-list per level.' },
  { lvl: 'hard', q: 'What is the range-tree trade-off compared with a kd tree?', a: 'Faster queries (O(log² n + k)) but more space (O(n log n))', d: ['Faster queries and less space', 'Slower queries and less space', 'Same time and same space'], e: 'The range tree spends memory to gain query speed.' },
];

function buildRangeTreeQuestions(rand: Rand) {
  const TOPIC = 'range-tree';
  const qs: Array<ReturnType<typeof mcq>> = [];

  const seenReported = new Set<string>();
  let guard = 0;
  while (qs.filter((item) => item.id.startsWith('rt-report-')).length < 60 && guard < 600) {
    guard += 1;
    const points = randomPoints(rand, randInt(rand, 5, 7));
    const rect = randomRect(rand);
    const key = `${pointText(points)}|${rect.join(',')}`;
    if (seenReported.has(key)) continue;
    seenReported.add(key);
    const built = buildRange(points);
    const result = queryRange(built.snapshot, rect);
    const count = result.reported.length;
    const index = seenReported.size;
    qs.push(mcq({
      id: `rt-report-${index}`,
      topic: TOPIC,
      subtopic: 'range-tree',
      difficulty: 'medium',
      question: `A 2d range tree stores the points ${pointText(points)}. The query rectangle is [${rect[0]}, ${rect[1]}] × [${rect[2]}, ${rect[3]}]. How many points are reported?`,
      correct: `${count}`,
      distractors: [`${count + 1}`, `${Math.max(0, count - 1)}`, `${points.length}`],
      explanation: `Only points whose x and y both fall in the rectangle are reported: ${count} of ${points.length}.`,
    }, rand));
  }

  const seenCanonical = new Set<string>();
  guard = 0;
  while (qs.filter((item) => item.id.startsWith('rt-canon-')).length < 40 && guard < 400) {
    guard += 1;
    const points = randomPoints(rand, randInt(rand, 5, 8));
    const rect = randomRect(rand);
    const key = `${pointText(points)}|${rect.join(',')}`;
    if (seenCanonical.has(key)) continue;
    seenCanonical.add(key);
    const built = buildRange(points);
    const result = queryRange(built.snapshot, rect);
    const count = result.canonical.length;
    qs.push(mcq({
      id: `rt-canon-${seenCanonical.size}`,
      topic: TOPIC,
      subtopic: 'range-tree',
      difficulty: 'hard',
      question: `A 2d range tree holds ${pointText(points)}. The x query range is [${rect[0]}, ${rect[1]}]. How many canonical nodes does the x-decomposition produce?`,
      correct: `${count}`,
      distractors: [`${count + 1}`, `${Math.max(0, count - 1)}`, `${points.length}`],
      explanation: `A balanced x-tree takes whole subtrees when they lie inside [${rect[0]}, ${rect[1]}]; here ${count} canonical node(s) result.`,
    }, rand));
  }

  for (let i = 0; i < 30; i += 1) {
    const points = randomPoints(rand, randInt(rand, 4, 7));
    const built = buildRange(points);
    const root = built.snapshot.root ? built.snapshot.nodes[built.snapshot.root] : null;
    const answer = root?.key ?? 0;
    const xs = points.map((point) => point[0]);
    qs.push(mcq({
      id: `rt-key-${i}`,
      topic: TOPIC,
      subtopic: 'range-tree',
      difficulty: 'medium',
      question: `Points ${pointText(points)} are stored in a 2d range tree keyed by x. Which value becomes the key of the root?`,
      correct: `${answer}`,
      distractors: [`${Math.min(...xs)}`, `${Math.max(...xs)}`, `${Math.min(...xs) + 1}`],
      explanation: `The root key is the smallest x in its right subtree: ${answer}.`,
    }, rand));
  }

  for (let i = 0; i < 30; i += 1) {
    const points = randomPoints(rand, randInt(rand, 3, 6));
    const sortedY = [...points].sort((left, right) => left[1] - right[1] || left[0] - right[0]);
    const sortedX = [...points].sort((left, right) => left[0] - right[0] || left[1] - right[1]);
    qs.push(mcq({
      id: `rt-ylist-${i}`,
      topic: TOPIC,
      subtopic: 'range-tree',
      difficulty: 'easy',
      question: `The range-tree root covers the points ${pointText(points)}. Which sequence is its y-list?`,
      correct: pointText(sortedY),
      distractors: [pointText(sortedX), pointText([...sortedY].reverse()), pointText([...points].reverse())],
      explanation: 'The y-list stores every point of the subtree sorted by y coordinate.',
    }, rand));
  }

  for (let i = 0; i < 20; i += 1) {
    const n = i + 2;
    qs.push(mcq({
      id: `rt-nodes-${n}`,
      topic: TOPIC,
      subtopic: 'range-tree',
      difficulty: 'easy',
      question: `A 2d range tree holds ${n} points, one per leaf. How many nodes does the whole x-tree have?`,
      correct: `${2 * n - 1}`,
      distractors: [`${2 * n}`, `${n}`, `${2 * n + 1}`],
      explanation: `A full binary tree with ${n} leaves has ${n} − 1 internal nodes, so ${2 * n} − 1 = ${2 * n - 1}.`,
    }, rand));
  }

  return [...qs, ...conceptBatch({ topic: TOPIC, prefix: 'rt', concepts: RANGE_CONCEPTS, rand, subtopic: 'range-tree' })];
}

// ── Kd tree ────────────────────────────────────────────────────────────────

const KD_CONCEPTS = [
  { lvl: 'easy', q: 'Where are the points stored in a kd tree?', a: 'In the leaves', d: ['In the internal nodes', 'In the root only', 'In an external hash table'], e: 'Internal nodes hold only separators; points live in leaves.' },
  { lvl: 'easy', q: 'What does an internal node of a 2d kd tree store?', a: 'An x or y separator line', d: ['A stored point', 'A y-sorted list', 'A hash value'], e: 'Each internal node splits its points by one coordinate.' },
  { lvl: 'easy', q: 'Which coordinate splits the root of a 2d kd tree first?', a: 'x', d: ['y', 'Either, chosen by hash', 'Both at once'], e: 'A 2d tree starts with x and alternates afterwards.' },
  { lvl: 'easy', q: 'How does the splitting axis change as you go down a kd tree?', a: 'It alternates x, then y, then x, …', d: ['It stays x at every level', 'It is random at every level', 'It becomes y only at leaves'], e: 'Levels cycle through the coordinates.' },
  { lvl: 'easy', q: 'What is the space cost of a kd tree with n points?', a: 'O(n)', d: ['O(n log n)', 'O(log n)', 'O(n²)'], e: 'The tree has O(n) nodes regardless of dimension.' },
  { lvl: 'easy', q: 'What happens when the query rectangle lies entirely left of an x separator?', a: 'Only the left subtree is visited', d: ['Both subtrees are visited', 'Only the right subtree is visited', 'The search stops with no points'], e: 'The right subtree cannot contain a point inside the rectangle.' },
  { lvl: 'easy', q: 'When are both children of a kd-tree node visited during a query?', a: 'When the query rectangle crosses or touches the separator line', d: ['When the node is a leaf', 'When the rectangle is empty', 'Never'], e: 'Each side may then hold points inside the rectangle.' },
  { lvl: 'easy', q: 'How is the separator value chosen when splitting a set of points on x?', a: 'A value between the largest x on the left and the smallest x on the right', d: ['The sum of all x values', 'Always zero', 'The largest y value'], e: 'Any line between the two halves separates them cleanly.' },
  { lvl: 'easy', q: 'Are kd trees static or dynamic data structures in the lecture?', a: 'Static — insert and delete are not guaranteed to keep balance', d: ['Dynamic with O(log n) insert', 'Dynamic with O(1) insert', 'They support only delete'], e: 'The lecture notes dynamic updates are not guaranteed to preserve the properties.' },
  { lvl: 'medium', q: 'What is the build time of a kd tree?', a: 'O(n log n)', d: ['O(n)', 'O(n²)', 'O(log n)'], e: 'T(n) = 2T(n/2) + O(n) solves to O(n log n).' },
  { lvl: 'medium', q: 'What is the 2d query time of a kd tree that reports k points?', a: 'O(√n + k)', d: ['O(log n + k)', 'O(log² n + k)', 'O(n + k)'], e: 'In d dimensions the bound is O(n^(1−1/d) + k).' },
  { lvl: 'medium', q: 'In d dimensions, what is the kd-tree query bound?', a: 'O(n^(1−1/d) + k)', d: ['O(log d n + k)', 'O(n + k) always', 'O(d k)'], e: 'The exponent comes from the level-by-level analysis.' },
  { lvl: 'medium', q: 'How many levels does a balanced kd tree on n points have?', a: 'O(log n)', d: ['O(n)', 'O(√n)', 'O(n log n)'], e: 'Every split divides the points into two almost-equal halves.' },
  { lvl: 'medium', q: 'Why does a kd tree use more space-efficient storage than a 2d range tree?', a: 'It stores no y-sorted lists at its nodes', d: ['It stores points only at the root', 'It drops the separators', 'It compresses the coordinates'], e: 'Without subtree lists the space stays O(n).' },
  { lvl: 'medium', q: 'Which structure answers 2d rectangle queries in O(log² n + k) time?', a: 'Range tree', d: ['Kd tree', 'Bloom filter', 'Disjoint sets'], e: 'The range tree y-lists give the faster bound at O(n log n) space.' },
  { lvl: 'medium', q: 'What does a leaf of a kd tree contain?', a: 'One point that is compared with the query rectangle', d: ['A separator line', 'A y-sorted list', 'Two separator lines'], e: 'Once a leaf is reached, its point is tested directly.' },
  { lvl: 'medium', q: 'A 2d kd tree splits first on x. What is the axis at the second level?', a: 'y', d: ['x', 'Neither', 'It depends on the point count'], e: 'Axes alternate level by level.' },
  { lvl: 'medium', q: 'A 3d kd tree cycles through which coordinates?', a: 'x, y, z, x, y, z, …', d: ['x, x, x, …', 'x, y, x, y, …', 'Only z'], e: 'Each level moves to the next coordinate and wraps around.' },
  { lvl: 'medium', q: 'What is the cost of finding the median in the kd build?', a: 'O(n) expected with a randomized selection', d: ['O(n²)', 'O(log n)', 'O(1)'], e: 'Linear-time selection gives the O(n log n) recurrence.' },
  { lvl: 'medium', q: 'When a query rectangle crosses a separator on x, what does the search do?', a: 'Visits both children', d: ['Visits only the left child', 'Visits only the right child', 'Reports every leaf without checking'], e: 'Points inside the rectangle may sit on either side.' },
  { lvl: 'medium', q: 'What is the main reason a kd-tree query can be slower than a range-tree query?', a: 'It must often follow both children near the rectangle edges', d: ['It stores points as strings', 'It cannot split on y', 'It needs O(n²) space'], e: 'The extra visits give the O(√n) term.' },
  { lvl: 'medium', q: 'How many points can a kd-tree leaf hold according to the lecture build procedure?', a: 'One', d: ['Two', 'Any number', 'None'], e: 'The recursion stops when a subset has a single point.' },
  { lvl: 'medium', q: 'During the build, how are the points partitioned at an x-splitting node?', a: 'Smaller x to the left, larger x to the right', d: ['Smaller y to the left, larger y to the right', 'Even indexes left, odd right', 'Random halves'], e: 'The active coordinate decides the split.' },
  { lvl: 'hard', q: 'Why is the kd-tree query cost O(√n + k) for a very thin horizontal rectangle in 2d?', a: 'Both children are followed on x levels and one child on y levels', d: ['Every leaf is always checked', 'It follows one path only', 'It rebuilds the tree'], e: 'Counting the visited nodes per level gives O(√n) plus reported points.' },
  { lvl: 'hard', q: 'What is the total number of nodes in a 2d kd tree with n points?', a: '2n − 1', d: ['n', 'n log n', '2n + 1'], e: 'n leaves plus n − 1 internal separator nodes.' },
  { lvl: 'hard', q: 'Why is a kd tree preferred over a range tree in high dimensions?', a: 'Its space stays O(n) regardless of dimension', d: ['Its query is always faster', 'It supports dynamic updates', 'It uses less time to build than O(n)'], e: 'Range trees need O(n log^(d−1) n) space.' },
  { lvl: 'hard', q: 'If a separator is stored as X = 4.5, which side holds points with x = 5?', a: 'Right', d: ['Left', 'Both', 'Neither'], e: 'Points with coordinate larger than the separator go right.' },
  { lvl: 'hard', q: 'A kd-tree internal node on y has separator Y = 6.5. Which side holds points with y = 6?', a: 'Left', d: ['Right', 'Both', 'Neither'], e: 'Points with coordinate smaller than the separator go left.' },
];

function buildKdTreeQuestions(rand: Rand) {
  const TOPIC = 'kd-tree';
  const qs: Array<ReturnType<typeof mcq>> = [];

  const seen = new Set<string>();
  let guard = 0;
  while (qs.filter((item) => item.id.startsWith('kd-report-')).length < 50 && guard < 400) {
    guard += 1;
    const points = randomPoints(rand, randInt(rand, 5, 7));
    const rect = randomRect(rand);
    const key = `${pointText(points)}|${rect.join(',')}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const built = buildKd(points);
    const result = queryKd(built.snapshot, rect);
    const count = result.reported.length;
    qs.push(mcq({
      id: `kd-report-${seen.size}`,
      topic: TOPIC,
      subtopic: 'kd-tree',
      difficulty: 'medium',
      question: `A 2d kd tree stores the points ${pointText(points)}. The query rectangle is [${rect[0]}, ${rect[1]}] × [${rect[2]}, ${rect[3]}]. How many points are reported?`,
      correct: `${count}`,
      distractors: [`${count + 1}`, `${Math.max(0, count - 1)}`, `${points.length}`],
      explanation: `The search prunes subtrees outside the rectangle and reports ${count} of ${points.length} points.`,
    }, rand));
  }

  const seenVisited = new Set<string>();
  guard = 0;
  while (qs.filter((item) => item.id.startsWith('kd-visit-')).length < 40 && guard < 400) {
    guard += 1;
    const points = randomPoints(rand, randInt(rand, 5, 8));
    const rect = randomRect(rand);
    const key = `${pointText(points)}|${rect.join(',')}`;
    if (seenVisited.has(key)) continue;
    seenVisited.add(key);
    const built = buildKd(points);
    const result = queryKd(built.snapshot, rect);
    const last = result.steps[result.steps.length - 1];
    const visited = Number(last.msgParams?.visited ?? 0);
    qs.push(mcq({
      id: `kd-visit-${seenVisited.size}`,
      topic: TOPIC,
      subtopic: 'kd-tree',
      difficulty: 'hard',
      question: `A 2d kd tree stores ${pointText(points)}. A query visits every node reached for the rectangle [${rect[0]}, ${rect[1]}] × [${rect[2]}, ${rect[3]}]. How many nodes are visited?`,
      correct: `${visited}`,
      distractors: [`${visited + 1}`, `${Math.max(1, visited - 1)}`, `${2 * points.length - 1}`],
      explanation: `Following the separator rules visits ${visited} of the ${2 * points.length - 1} nodes.`,
    }, rand));
  }

  for (let i = 0; i < 30; i += 1) {
    const points = randomPoints(rand, randInt(rand, 4, 7));
    const built = buildKd(points);
    const root = built.snapshot.root ? built.snapshot.nodes[built.snapshot.root] : null;
    const split = root?.split ?? 0;
    const xs = points.map((point) => point[0]);
    const answer = Number.isInteger(split) ? `${split}` : split.toFixed(1);
    qs.push(mcq({
      id: `kd-split-${i}`,
      topic: TOPIC,
      subtopic: 'kd-tree',
      difficulty: 'medium',
      question: `The points ${pointText(points)} are stored in a 2d kd tree. Which x value is stored as the root separator?`,
      correct: answer,
      distractors: [`${Math.min(...xs)}`, `${Math.max(...xs)}`, `${Math.max(...xs) - 1}`],
      explanation: 'The root splits on x between the largest x of the left half and the smallest x of the right half.',
    }, rand));
  }

  const branchQuestions = new Set<string>();
  for (let i = 0; i < 40; i += 1) {
    const split = randInt(rand, 2, 8) + 0.5;
    const lo = randInt(rand, 0, 9);
    const hi = lo + randInt(rand, 0, 3);
    const key = `${split}|${lo}|${hi}`;
    if (branchQuestions.has(key)) { i -= 1; continue; }
    branchQuestions.add(key);
    const answer = hi < split ? 'Left only' : lo > split ? 'Right only' : 'Both';
    qs.push(mcq({
      id: `kd-branch-${branchQuestions.size}`,
      topic: TOPIC,
      subtopic: 'kd-tree',
      difficulty: 'medium',
      question: `A kd-tree node splits on x at ${split}. The query rectangle has x interval [${lo}, ${hi}]. Which children are visited?`,
      correct: answer,
      distractors: ['Left only', 'Right only', 'Both'].filter((option) => option !== answer),
      explanation: hi < split ? `hi = ${hi} < ${split}, so the rectangle is left of the separator.` : lo > split ? `lo = ${lo} > ${split}, so the rectangle is right of the separator.` : `The interval [${lo}, ${hi}] crosses ${split}, so both children are visited.`,
    }, rand));
  }

  for (let i = 0; i < 15; i += 1) {
    const n = i + 2;
    qs.push(mcq({
      id: `kd-internal-${n}`,
      topic: TOPIC,
      subtopic: 'kd-tree',
      difficulty: 'easy',
      question: `A 2d kd tree stores ${n} points, one per leaf. How many internal separator nodes does it have?`,
      correct: `${n - 1}`,
      distractors: [`${n}`, `${2 * n - 1}`, `${n - 2}`],
      explanation: `A full binary tree with ${n} leaves has ${n} − 1 internal nodes.`,
    }, rand));
  }

  return [...qs, ...conceptBatch({ topic: TOPIC, prefix: 'kd', concepts: KD_CONCEPTS, rand, subtopic: 'kd-tree' })];
}

// ── Disjoint sets ──────────────────────────────────────────────────────────

const DSU_CONCEPTS = [
  { lvl: 'easy', q: 'How is a disjoint-sets structure represented in memory?', a: 'An array p[] where p[i] is the parent of element i', d: ['A hash table of sets', 'A 2d array of pairs', 'A linked list of all elements'], e: 'Each set is a tree stored through parent links.' },
  { lvl: 'easy', q: 'Initially, how are n disjoint sets created?', a: 'Each element i is its own set with p[i] = i', d: ['All elements start in one set', 'p[i] is set to 0 for every i', 'The array starts empty'], e: 'Singleton sets are the starting configuration.' },
  { lvl: 'easy', q: 'What does Find(a) return?', a: 'The identifier of the set containing a, which is the root of its tree', d: ['The parent of a only', 'The number of sets', 'The size of the set'], e: 'Walking parent links reaches the root, whose id names the set.' },
  { lvl: 'easy', q: 'What does Union(a, b) do?', a: 'Merges the two sets that contain a and b', d: ['Deletes both elements', 'Returns whether a equals b', 'Swaps the parents of a and b'], e: 'The two trees become one tree.' },
  { lvl: 'easy', q: 'In the weight rule, which root becomes the parent?', a: 'The root of the tree with more elements', d: ['The root with the smaller identifier', 'The root with fewer elements', 'Both roots stay equal'], e: 'Attaching the smaller tree under the larger one bounds the height.' },
  { lvl: 'easy', q: 'What extra information does the weight rule store at each root?', a: 'The number of elements in its set', d: ['The smallest element of the set', 'The height of the tree', 'The id of the previous root'], e: 'Comparing set sizes picks the parent root.' },
  { lvl: 'easy', q: 'Which nodes of a set tree are the roots?', a: 'Nodes whose parent is themselves', d: ['All leaves', 'Every node with children', 'The even-numbered elements'], e: 'p[i] = i marks a root.' },
  { lvl: 'easy', q: 'What array is enough to represent all the set trees?', a: 'The parent array p[]', d: ['An adjacency matrix', 'A list of children arrays', 'A 2d distance table'], e: 'Parent links alone represent the forest; child links are not needed.' },
  { lvl: 'easy', q: 'What happens to the number of sets after a successful Union?', a: 'It decreases by 1', d: ['It increases by 1', 'It doubles', 'It stays the same'], e: 'Two sets become one.' },
  { lvl: 'medium', q: 'What is the time complexity of Find under the weight rule?', a: 'O(log n)', d: ['O(1)', 'O(n)', 'O(log² n)'], e: 'The weighted tree height is at most log₂ n.' },
  { lvl: 'medium', q: 'What is the time complexity of Union under the weight rule?', a: 'O(log n)', d: ['O(1)', 'O(n)', 'O(n log n)'], e: 'Union does two Finds plus constant work.' },
  { lvl: 'medium', q: 'Without the weight rule, what can the tree height become?', a: 'O(n)', d: ['O(log n)', 'O(1)', 'O(log² n)'], e: 'Linking roots arbitrarily can build a chain.' },
  { lvl: 'medium', q: 'What is the maximum height of a weighted tree with N nodes?', a: '⌊log₂ N⌋', d: ['N − 1', 'N / 2', '√N'], e: 'Each link move at least doubles the size of the set being attached.' },
  { lvl: 'medium', q: 'Why does the weight rule guarantee logarithmic height?', a: 'A root is only linked under a tree at least as large, so size at least doubles each time its height grows', d: ['Because the root ids are sorted', 'Because paths are compressed', 'Because the tree is balanced by rotations'], e: 'Each upward move means the containing set at least doubled.' },
  { lvl: 'medium', q: 'What does Union(a, b) return or do when a and b are already in the same set?', a: 'Nothing changes', d: ['The height doubles', 'A new set is created', 'Element b is deleted'], e: 'Both Finds return the same root, so there is nothing to link.' },
  { lvl: 'medium', q: 'Which operations are needed to check whether two elements are connected?', a: 'Two Find calls with the same root result', d: ['One Union call only', 'Sorting the elements', 'Scanning the parent array'], e: 'They are in the same set exactly when Find returns the same root.' },
  { lvl: 'medium', q: 'Does the lecture implementation of Find compress the path?', a: 'No, it only follows parent links', d: ['Yes, it always compresses', 'Yes, by splitting every other node', 'It rebuilds the tree'], e: 'The lecture keeps path compression as a separate optional improvement.' },
  { lvl: 'medium', q: 'Which set identifier does Union(1, 2) leave for both elements if both are singletons?', a: '1, because the first root kept is linked under the second… the chosen root depends on the implementation tie rule', d: ['Always 2 regardless of the rule', 'Always a new id 3', 'Undefined'], e: 'With equal sizes any tie rule is valid; the remaining root is the set identifier.' },
  { lvl: 'medium', q: 'In the lecture example, after Union(1,2), Union(3,4), Union(0,1), Union(1,3), what is Find(4)?', a: '2', d: ['4', '0', '3'], e: 'The four unions merge every element into the set whose root is 2.' },
  { lvl: 'medium', q: 'What does the parent array p[] store?', a: 'For each element, the id of its parent in the set tree', d: ['The size of each set', 'The root of every set', 'The height of every node'], e: 'p[i] = i means i is a root.' },
  { lvl: 'medium', q: 'How many Union calls are needed to merge n singleton sets into one set?', a: 'n − 1', d: ['n', 'n / 2', 'log n'], e: 'Every successful union removes exactly one set.' },
  { lvl: 'medium', q: 'What happens to the parent array when a root is linked under another root?', a: 'Only the parent entry of the linked root changes', d: ['Every element in the smaller set changes parent', 'All entries change to 0', 'The array is reversed'], e: 'Elements still point to their previous parents; only the root link changes.' },
  { lvl: 'hard', q: 'In the weight-rule proof, if tree a is attached under tree b, what bounds the height of the result?', a: 'max(H(a) + 1, H(b))', d: ['H(a) + H(b)', 'min(H(a), H(b))', 'H(a) × H(b)'], e: 'Only the depth of every node in a grows by one.' },
  { lvl: 'hard', q: 'If tree a has at most N/2 nodes, what is H(a) + 1 bounded by?', a: 'log₂ N', d: ['N', '2 log₂ N', 'log₂ N + N'], e: 'H(a) ≤ log₂(N/2) = log₂ N − 1, so adding one gives ≤ log₂ N.' },
  { lvl: 'hard', q: 'What is the height of a weighted tree with 8 nodes at most?', a: '3', d: ['7', '8', '4'], e: 'log₂ 8 = 3 edges.' },
  { lvl: 'hard', q: 'What is the height of a weighted tree with 16 nodes at most?', a: '4', d: ['15', '16', '8'], e: 'log₂ 16 = 4 edges.' },
  { lvl: 'hard', q: 'A sequence of m Unions and Finds under the weight rule costs how much in total?', a: 'O(m log n)', d: ['O(m)', 'O(m n)', 'O(m log² n)'], e: 'Each operation costs O(log n).' },
];

function randomUnionOps(rand: Rand, n: number, count: number): string {
  const ops: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = randInt(rand, 0, n - 1);
    let b = randInt(rand, 0, n - 1);
    if (a === b) b = (b + 1) % n;
    ops.push(`u ${a} ${b}`);
  }
  return ops.join('; ');
}

function rootOf(parent: readonly number[], start: number): number {
  let current = start;
  while (parent[current] !== current) current = parent[current];
  return current;
}

function buildDisjointSetsQuestions(rand: Rand) {
  const TOPIC = 'disjoint-sets';
  const qs: Array<ReturnType<typeof mcq>> = [];
  const seen = new Set<string>();

  let guard = 0;
  let parentCounter = 0;
  while (parentCounter < 50 && guard < 400) {
    guard += 1;
    const n = randInt(rand, 5, 7);
    const ops = randomUnionOps(rand, n, randInt(rand, 3, 5));
    const key = `${n}|${ops}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const result = runDisjointSets(String(n), ops);
    if (!result.ok) continue;
    parentCounter += 1;
    const element = randInt(rand, 0, n - 1);
    const value = result.snapshot.parent[element];
    qs.push(mcq({
      id: `dsu-parent-${parentCounter}`,
      topic: TOPIC,
      subtopic: 'disjoint-sets',
      difficulty: 'medium',
      question: `Elements 0..${n - 1} start as singleton sets. The operations ${ops} run with the weight rule. What is p[${element}] at the end?`,
      correct: `${value}`,
      distractors: [`${element}`, `${(value + 1) % n}`, `${(element + 1) % n}`],
      explanation: 'Linking a root under another root only changes that root\'s parent entry.',
    }, rand));
  }

  guard = 0;
  let rootCounter = 0;
  while (rootCounter < 40 && guard < 400) {
    guard += 1;
    const n = randInt(rand, 5, 7);
    const ops = randomUnionOps(rand, n, randInt(rand, 3, 5));
    const key = `root|${n}|${ops}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const result = runDisjointSets(String(n), ops);
    if (!result.ok) continue;
    rootCounter += 1;
    const element = randInt(rand, 0, n - 1);
    const root = rootOf(result.snapshot.parent, element);
    qs.push(mcq({
      id: `dsu-find-${rootCounter}`,
      topic: TOPIC,
      subtopic: 'disjoint-sets',
      difficulty: 'medium',
      question: `With the weight rule, a disjoint-sets structure on 0..${n - 1} runs ${ops}. What does Find(${element}) return?`,
      correct: `${root}`,
      distractors: [`${element}`, ...Array.from({ length: n }, (_, index) => `${index}`).filter((value) => value !== `${root}` && value !== `${element}`).slice(0, 2)],
      explanation: 'Find follows parent links until a node is its own parent; that node is the root.',
    }, rand));
  }

  for (let i = 0; i < 40; i += 1) {
    const n = randInt(rand, 5, 8);
    const ops = randomUnionOps(rand, n, randInt(rand, 2, 5));
    const result = runDisjointSets(String(n), ops);
    if (!result.ok) continue;
    qs.push(mcq({
      id: `dsu-sets-${i}`,
      topic: TOPIC,
      subtopic: 'disjoint-sets',
      difficulty: 'easy',
      question: `Starting from ${n} singleton sets, the weighted disjoint-sets structure runs ${ops}. How many sets remain at the end?`,
      correct: `${result.sets}`,
      distractors: [`${result.sets + 1}`, `${Math.max(1, result.sets - 1)}`, `${n}`],
      explanation: `Each successful union reduces the set count by one; ${result.sets} set(s) remain.`,
    }, rand));
  }

  for (let i = 0; i < 30; i += 1) {
    const sizeA = randInt(rand, 1, 5);
    const sizeB = randInt(rand, 1, 5);
    const rootA = i % 9;
    const rootB = (rootA + 1 + (i % 3)) % 10;
    const parent = sizeA >= sizeB ? rootA : rootB;
    qs.push(mcq({
      id: `dsu-weight-${i}`,
      topic: TOPIC,
      subtopic: 'disjoint-sets',
      difficulty: 'medium',
      question: `Root ${rootA} holds a set of ${sizeA} element(s) and root ${rootB} holds a set of ${sizeB} element(s). Union(${rootA}, ${rootB}) uses the weight rule. Which root becomes the parent?`,
      correct: `${parent}`,
      distractors: [`${parent === rootA ? rootB : rootA}`, 'Both stay roots', 'Neither'],
      explanation: `The larger set keeps its root on top: ${Math.max(sizeA, sizeB)} ≥ ${Math.min(sizeA, sizeB)}, so root ${parent} stays the parent.`,
    }, rand));
  }

  for (let i = 0; i < 20; i += 1) {
    const nodes = i + 2;
    const bound = Math.floor(Math.log2(nodes));
    qs.push(mcq({
      id: `dsu-height-${nodes}`,
      topic: TOPIC,
      subtopic: 'disjoint-sets',
      difficulty: 'hard',
      question: `A disjoint-sets tree contains ${nodes} nodes built with the weight rule. What is its height in edges at most?`,
      correct: `${bound}`,
      distractors: [`${nodes - 1}`, `${nodes}`, `${Math.floor(Math.log2(nodes)) + 1}`],
      explanation: `Height ≤ log₂ N = log₂ ${nodes} ≈ ${bound} edges.`,
    }, rand));
  }

  return [...qs, ...conceptBatch({ topic: TOPIC, prefix: 'dsu', concepts: DSU_CONCEPTS, rand, subtopic: 'disjoint-sets' })];
}

// ── Bloom filter ───────────────────────────────────────────────────────────

const BLOOM_CONCEPTS = [
  { lvl: 'easy', q: 'What does a Bloom filter store?', a: 'An array of m bits with k hash functions', d: ['A sorted list of all elements', 'A tree of elements', 'A table of element counts'], e: 'Only bits are stored; the elements themselves are not.' },
  { lvl: 'easy', q: 'When an empty Bloom filter is created, what are its bits?', a: 'All 0', d: ['All 1', 'Alternating 0 and 1', 'Random'], e: 'An empty filter has m zero bits.' },
  { lvl: 'easy', q: 'What does inserting an element do in a Bloom filter?', a: 'Sets the k hash positions to 1', d: ['Stores the element in a bucket', 'Appends the element to a list', 'Flips all m bits'], e: 'Only the k positions returned by the hash functions change.' },
  { lvl: 'easy', q: 'Can an element be removed from a Bloom filter?', a: 'No', d: ['Yes, by clearing its k bits', 'Yes, by rehashing the table', 'Only if it was inserted first'], e: 'Clearing a bit could destroy information about other elements.' },
  { lvl: 'easy', q: 'What answers can a Bloom-filter membership query give?', a: 'Definitely absent or maybe present', d: ['Present or absent with certainty', 'Only the element count', 'The position of the element'], e: 'False positives are possible, false negatives are not.' },
  { lvl: 'easy', q: 'When does a query say "definitely absent"?', a: 'When at least one of its k hash bits is 0', d: ['When all k hash bits are 1', 'When k is even', 'When the filter is full'], e: 'An inserted element would have set every one of its bits.' },
  { lvl: 'easy', q: 'When does a query say "maybe present"?', a: 'When all k hash bits are 1', d: ['When at least one bit is 0', 'When n > m', 'When k = 0'], e: 'All bits being 1 may come from other elements, so it is only "maybe".' },
  { lvl: 'easy', q: 'Which kind of error can a Bloom filter make?', a: 'A false positive', d: ['A false negative', 'Both false positives and false negatives', 'No errors at all'], e: 'It never misses an inserted element, but it can report a non-member as maybe present.' },
  { lvl: 'easy', q: 'What does the parameter m measure?', a: 'The number of bits in the filter', d: ['The number of hash functions', 'The number of inserted elements', 'The time limit'], e: 'm is the bit-array length.' },
  { lvl: 'easy', q: 'What does the parameter k measure?', a: 'The number of hash functions', d: ['The number of bits', 'The number of elements', 'The number of queries'], e: 'Each inserted element sets k hash positions.' },
  { lvl: 'medium', q: 'What is the probability that a bit stays 0 after one hash call with uniform hashing?', a: '1 − 1/m', d: ['1/m', '1', '0'], e: 'One of the m positions would be set, so the bit is untouched with probability 1 − 1/m.' },
  { lvl: 'medium', q: 'After inserting n elements with k hashes, what is the approximate false-positive probability?', a: '(1 − e^(−kn/m))^k', d: ['(1 − e^(−km/n))^k', 'e^(−kn/m)', '1 − (1 − 1/m)^n'], e: 'The standard approximation is (1 − e^(−kn/m))^k.' },
  { lvl: 'medium', q: 'Given m and n, which value of k minimises the false-positive probability?', a: '(m / n) ln 2', d: ['m / n', 'n / m', 'ln m'], e: 'Differentiating the probability shows the optimum at k = (m/n) ln 2.' },
  { lvl: 'medium', q: 'What is the time of inserting one element?', a: 'O(k)', d: ['O(m)', 'O(n)', 'O(log m)'], e: 'Insertion sets exactly k bits.' },
  { lvl: 'medium', q: 'What is the time of one membership query?', a: 'O(k)', d: ['O(m)', 'O(n)', 'O(log n)'], e: 'Querying checks exactly k bits.' },
  { lvl: 'medium', q: 'Why is a Bloom filter useful in front of a slow lookup?', a: 'A definitely absent answer lets the query skip the slow lookup', d: ['It stores all the data', 'It sorts the data', 'It compresses the data'], e: 'Most missing queries are answered by a fast bit check.' },
  { lvl: 'medium', q: 'What happens to the false-positive rate as more elements are inserted?', a: 'It increases', d: ['It decreases', 'It stays the same', 'It becomes 0'], e: 'More bits become 1, so accidental all-ones hits are more likely.' },
  { lvl: 'medium', q: 'How is q defined in the false-positive analysis?', a: 'The probability that a certain bit is not set to 1', d: ['The probability that a bit is 1', 'The number of queries', 'The number of hash functions'], e: 'q = 1 − q, and p = 1 − q is the bit-is-1 probability.' },
  { lvl: 'medium', q: 'After one element is inserted, what is q before approximation?', a: '(1 − 1/m)^k', d: ['(1 − 1/m)', '(1 − k/m)', '1 − (1/m)^k'], e: 'Each of the k hash calls independently leaves the bit zero with probability 1 − 1/m.' },
  { lvl: 'medium', q: 'After n elements are inserted, what is q before approximation?', a: '(1 − 1/m)^(kn)', d: ['(1 − 1/m)^n', '(1 − k/m)^n', '(1 − 1/n)^(km)'], e: 'n × k total hash calls each avoid the bit with probability 1 − 1/m.' },
  { lvl: 'medium', q: 'Which approximation turns (1 − 1/m)^(kn) into an exponential?', a: '1 − 1/m ≈ e^(−1/m)', d: ['1 − 1/m ≈ 1 + 1/m', 'e^x ≈ 1 − x for large x', '1/m ≈ ln 2'], e: 'Therefore q ≈ e^(−kn/m).' },
  { lvl: 'medium', q: 'Given n and a target false-positive probability fp, what m is required?', a: '−n ln(fp) / (ln 2)²', d: ['−n ln(fp)', 'n ln(fp) / ln 2', '(ln fp) / n'], e: 'Solving for m gives the required bit-array size.' },
  { lvl: 'medium', q: 'With a target false-positive probability fp, what is the optimal number of bits per element?', a: 'log₂(1/fp) / ln 2', d: ['log₂(1/fp)', 'ln(1/fp)', '1 / fp'], e: 'm/n = log₂(1/fp) / ln 2 at the optimal k.' },
  { lvl: 'hard', q: 'With a target false-positive probability fp, what is the optimal k?', a: '−log₂(fp)', d: ['log₂(1/fp) / ln 2', 'ln(fp)', '1 / fp'], e: 'k = −log₂ fp follows from k = (m/n) ln 2 and the m formula.' },
  { lvl: 'hard', q: 'For m = 16, n = 4, what is the optimal k rounded?', a: '3', d: ['2', '4', '8'], e: 'k = (16/4) ln 2 ≈ 2.77, so 3.' },
  { lvl: 'hard', q: 'If the same position is returned by two hash functions, what happens?', a: 'The bit is simply set to 1 twice', d: ['The insert fails', 'The filter doubles in size', 'The element is rejected'], e: 'Duplicate positions are harmless.' },
  { lvl: 'hard', q: 'Can a Bloom filter ever return "definitely absent" for an inserted element?', a: 'No', d: ['Yes, when m is small', 'Yes, when k is large', 'Yes, after many inserts'], e: 'Inserting sets all k of its bits, so a query always sees them as 1.' },
  { lvl: 'hard', q: 'A Bloom filter answers "maybe present" for a word that was never inserted. What is this outcome called?', a: 'A false positive', d: ['A false negative', 'A miss', 'A collision'], e: 'Bits set by other elements can make every hash position look occupied.' },
];

const BLOOM_WORDS = ['cat', 'dog', 'bird', 'cow', 'fox', 'ant', 'bee', 'owl', 'bat', 'hen', 'pig', 'rat', 'elk', 'yak', 'emu', 'jay'];

function buildBloomFilterQuestions(rand: Rand) {
  const TOPIC = 'bloom-filter';
  const qs: Array<ReturnType<typeof mcq>> = [];
  const seen = new Set<string>();

  let guard = 0;
  let counter = 0;
  while (counter < 40 && guard < 400) {
    guard += 1;
    const start = randInt(rand, 0, BLOOM_WORDS.length - 1);
    const count = randInt(rand, 2, 4);
    const items = Array.from({ length: count }, (_, index) => BLOOM_WORDS[(start + index) % BLOOM_WORDS.length]);
    const query = BLOOM_WORDS[(start + count + randInt(rand, 0, 3)) % BLOOM_WORDS.length];
    const key = `${items.join(',')}|${query}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const result = runBloomFilter(items.join(', '), query);
    if (!result.ok) continue;
    counter += 1;
    const present = result.result === 'maybe';
    qs.push(mcq({
      id: `bloom-query-${counter}`,
      topic: TOPIC,
      subtopic: 'bloom-filter',
      difficulty: 'medium',
      question: `A Bloom filter with m = 16 and k = 3 inserts ${items.map((item) => `"${item}"`).join(', ')}. What does a membership query for "${query}" return?`,
      correct: present ? 'Maybe present' : 'Definitely absent',
      distractors: [present ? 'Definitely absent' : 'Maybe present', 'Definitely present', 'Cannot be answered'],
      explanation: present
        ? 'Every one of its 3 hash bits is 1, so the filter answers "maybe present".'
        : 'At least one of its 3 hash bits is still 0, so the filter answers "definitely absent".',
    }, rand));
  }

  guard = 0;
  let bitsCounter = 0;
  while (bitsCounter < 40 && guard < 400) {
    guard += 1;
    const start = randInt(rand, 0, BLOOM_WORDS.length - 1);
    const count = randInt(rand, 1, 3);
    const items = Array.from({ length: count }, (_, index) => BLOOM_WORDS[(start + index * 2) % BLOOM_WORDS.length]);
    const key = `bits|${items.join(',')}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const result = runBloomFilter(items.join(', '), items[0]);
    if (!result.ok) continue;
    bitsCounter += 1;
    const ones = result.snapshot.bits.reduce((sum, bit) => sum + bit, 0);
    qs.push(mcq({
      id: `bloom-bits-${bitsCounter}`,
      topic: TOPIC,
      subtopic: 'bloom-filter',
      difficulty: 'hard',
      question: `A Bloom filter with m = 16 and k = 3 inserts ${items.map((item) => `"${item}"`).join(', ')}. How many bits are set to 1 afterwards?`,
      correct: `${ones}`,
      distractors: [`${ones - 1}`, `${ones + 1}`, `${3 * items.length}`],
      explanation: `${3 * items.length} hash positions are set, but some positions can repeat, so ${ones} distinct bit(s) end up as 1.`,
    }, rand));
  }

  for (let i = 0; i < 40; i += 1) {
    const m = [8, 16, 32, 64][i % 4];
    const k = [1, 2, 3, 4][(i * 3) % 4];
    const n = 1 + ((i * 7) % Math.max(2, Math.floor(m / 2)));
    const fp = Number(Math.pow(1 - Math.exp(-(k * n) / m), k).toFixed(3));
    qs.push(mcq({
      id: `bloom-fp-${i}`,
      topic: TOPIC,
      subtopic: 'bloom-filter',
      difficulty: 'hard',
      question: `A Bloom filter has m = ${m} bits and k = ${k} hashes and holds n = ${n} inserted elements. Using (1 − e^(−kn/m))^k, what is the approximate false-positive probability (to 3 decimals)?`,
      correct: `${fp}`,
      distractors: [
        `${Number((1 - Math.exp(-(k * n) / m)).toFixed(3))}`,
        `${Number(Math.pow(1 - Math.exp(-(n * 1) / m), k).toFixed(3))}`,
        `${Number((Math.exp(-(k * n) / m)).toFixed(3))}`,
      ],
      explanation: `(1 − e^(−${k}·${n}/${m}))^${k} ≈ ${fp}.`,
    }, rand));
  }

  for (let i = 0; i < 35; i += 1) {
    const m = [8, 12, 16, 24, 32, 48, 64][i % 7];
    const n = 2 + ((i * 3) % 7);
    const optimal = Math.max(1, Math.round((m / n) * Math.LN2));
    qs.push(mcq({
      id: `bloom-kopt-${i}`,
      topic: TOPIC,
      subtopic: 'bloom-filter',
      difficulty: 'hard',
      question: `A Bloom filter uses m = ${m} bits for n = ${n} elements. Which value of k is closest to the optimum (m/n) ln 2?`,
      correct: `${optimal}`,
      distractors: [`${optimal + 1}`, `${Math.max(1, optimal - 1)}`, `${m}`],
      explanation: `(m/n) ln 2 = (${m}/${n}) · 0.693 ≈ ${((m / n) * Math.LN2).toFixed(2)}, so k = ${optimal}.`,
    }, rand));
  }

  for (let i = 0; i < 30; i += 1) {
    const n = 10 + (i % 9) * 10;
    const fp = [0.1, 0.05, 0.01][i % 3];
    const required = Math.ceil((-n * Math.log(fp)) / (Math.LN2 ** 2));
    qs.push(mcq({
      id: `bloom-mreq-${i}`,
      topic: TOPIC,
      subtopic: 'bloom-filter',
      difficulty: 'hard',
      question: `A Bloom filter must hold n = ${n} elements with false-positive probability at most ${fp}. How many bits m are required: m = −n ln(fp) / (ln 2)²?`,
      correct: `${required}`,
      distractors: [`${Math.ceil(-n * Math.log(fp))}`, `${Math.ceil((-n * Math.log(fp)) / Math.LN2)}`, `${n * 2}`],
      explanation: `−${n} ln(${fp}) / (ln 2)² ≈ ${((-n * Math.log(fp)) / (Math.LN2 ** 2)).toFixed(1)}, rounded up to ${required} bits.`,
    }, rand));
  }

  for (let i = 0; i < 20; i += 1) {
    const word = BLOOM_WORDS[i % BLOOM_WORDS.length];
    qs.push(mcq({
      id: `bloom-pos-${i}`,
      topic: TOPIC,
      subtopic: 'bloom-filter',
      difficulty: 'easy',
      question: `A Bloom filter has m = 16 bits and k = 3 hash functions. How many bit positions does inserting "${word}" set?`,
      correct: '3',
      distractors: ['1', '16', '48'],
      explanation: 'Every insertion sets exactly k = 3 positions.',
    }, rand));
  }

  return [...qs, ...conceptBatch({ topic: TOPIC, prefix: 'bloom', concepts: BLOOM_CONCEPTS, rand, subtopic: 'bloom-filter' })];
}

const BUILDERS: Record<(typeof ADVANCED_PRACTICE_TOPIC_IDS)[number], (rand: Rand) => Array<ReturnType<typeof mcq>>> = {
  'interval-tree': buildIntervalTreeQuestions,
  'range-tree': buildRangeTreeQuestions,
  'kd-tree': buildKdTreeQuestions,
  'disjoint-sets': buildDisjointSetsQuestions,
  'bloom-filter': buildBloomFilterQuestions,
};

/** Build the question bank for one newer advanced-structures topic. */
export function buildAdvancedStructureTopic(topicId: string) {
  const builder = BUILDERS[topicId as keyof typeof BUILDERS];
  if (!builder) throw new Error(`Unknown advanced structure practice topic: ${topicId}`);
  const index = (ADVANCED_PRACTICE_TOPIC_IDS as readonly string[]).indexOf(topicId);
  const seed = 0x7a31 + index * 613;
  return uniqueBy(builder(makeRng(seed)), (question) => question.id);
}
