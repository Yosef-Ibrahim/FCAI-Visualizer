// @ts-check

// ── Educational code listings ───────────────────────────────────────────────
// Shared fragments are compiled once; each strategy only supplies the lines
// that genuinely differ (the probe formula and the secondary-hash setup).
// Tagged lines also produce the line map the trace uses, so `codeLines` can
// never drift from the rendered listing.

import { HASH_OPS, HASH_STRATEGIES } from './hash';

/**
 * @typedef {{ text: string, tag?: string }} ListingLine
 * @typedef {{ lines: string[], marks: Record<string, number> }} CompiledListing
 */

/**
 * @param {string} text
 * @param {string} [tag]
 * @returns {ListingLine}
 */
const line = (text: string, tag?: string) => ({ text, tag });

/**
 * Compiles tagged lines into the rendered text plus a marker → index map.
 * Only the first line carrying a tag becomes the marker, which keeps repeated
 * control-flow lines (loop, return) stable.
 *
 * @param {ListingLine[]} items
 * @returns {CompiledListing}
 */
interface ListingLine { text: string; tag?: string }
interface CompiledListing { lines: string[]; marks: Record<string, number> }
function compile(items: ListingLine[]): CompiledListing {
  const lines: string[] = [];
  /** @type {Record<string, number>} */
  const marks: Record<string, number> = {};
  items.forEach((item, index) => {
    lines.push(item.text);
    if (item.tag && marks[item.tag] === undefined) marks[item.tag] = index;
  });
  return { lines, marks };
}

/** Shared C++ slot declaration, emitted once instead of per strategy. */
export const CPP_SLOT_ENUM = 'enum class SlotState { EMPTY, OCCUPIED, DELETED };';
export const CPP_SLOT_STRUCT = 'struct Slot { SlotState state = SlotState::EMPTY; int key = 0; };';

/**
 * The three C++ slot lines shared by every open-addressing listing.
 *
 * @returns {ListingLine[]}
 */
function cppSlotPrelude() {
  return [line('#include <vector>'), line(CPP_SLOT_ENUM), line(CPP_SLOT_STRUCT)];
}

/** @typedef {'js' | 'python' | 'cpp'} Lang */

/**
 * Probe formula line for the chosen strategy.
 *
 * @param {string} strategy
 * @param {Lang} lang
 * @returns {ListingLine}
 */
function probeFormula(strategy: string, lang: string) {
  const expression = strategy === 'linear'
    ? 'i'
    : strategy === 'quadratic'
      ? 'i * i'
      : 'i * h2';

  if (lang === 'js') return line(`    const idx = (h1 + ${expression}) % m;`, 'probe');
  if (lang === 'python') return line(`        idx = (h1 + ${expression}) % m`, 'probe');
  return line(`        int idx = (h1 + ${expression}) % m;`, 'probe');
}

/**
 * Secondary-hash setup: double hashing computes h2; the other strategies only
 * need a visited set for cycle detection. Same slot in every listing.
 *
 * @param {string} strategy
 * @param {Lang} lang
 * @returns {ListingLine}
 */
function setupLine(strategy: string, lang: string) {
  const isDouble = strategy === 'double';
  if (lang === 'js') {
    return isDouble
      ? line('  const h2 = R - (((key % R) + R) % R);', 'setup')
      : line('  const visited = new Set();', 'setup');
  }
  if (lang === 'python') {
    return isDouble
      ? line('    h2 = R - (key % R)', 'setup')
      : line('    visited = set()', 'setup');
  }
  return isDouble
    ? line('    int h2 = R - (((key % R) + R) % R);', 'setup')
    : line('    std::vector<bool> seen(m, false);', 'setup');
}

/**
 * @param {string} strategy
 * @returns {Record<string, Record<Lang, CompiledListing>>}
 */
function buildOpenAddressing(strategy: string) {
  const insertJs = compile([
    line('function insert(table, key, m, R) {'),
    line('  const h1 = ((key % m) + m) % m;', 'compute'),
    setupLine(strategy, 'js'),
    line('  let firstDel = -1;'),
    line('  for (let i = 0; i < m; i++) {', 'loop'),
    probeFormula(strategy, 'js'),
    line('    if (table[idx].state === "OCCUPIED") {', 'collision'),
    line('      if (table[idx].key === key) return false;', 'duplicate'),
    line('    } else if (table[idx].state === "DELETED") {', 'tombstone'),
    line('      if (firstDel === -1) firstDel = idx;'),
    line('    } else {'),
    line('      const dest = firstDel !== -1 ? firstDel : idx;'),
    line('      table[dest] = { state: "OCCUPIED", key };', 'write'),
    line('      return true;'),
    line('    }'),
    line('  }'),
    line('  if (firstDel !== -1) {', 'reuse'),
    line('    table[firstDel] = { state: "OCCUPIED", key };'),
    line('    return true;'),
    line('  }'),
    line('  return false; // table full or probe cycle', 'error'),
    line('}'),
  ]);

  const insertPython = compile([
    line('def insert(table, key, m, R):'),
    line('    h1 = key % m', 'compute'),
    setupLine(strategy, 'python'),
    line('    first_del = -1'),
    line('    for i in range(m):', 'loop'),
    probeFormula(strategy, 'python'),
    line('        if table[idx].state == "OCCUPIED":', 'collision'),
    line('            if table[idx].key == key: return False', 'duplicate'),
    line('        elif table[idx].state == "DELETED":', 'tombstone'),
    line('            if first_del == -1: first_del = idx'),
    line('        else:'),
    line('            dest = first_del if first_del != -1 else idx'),
    line('            table[dest] = Slot("OCCUPIED", key)', 'write'),
    line('            return True'),
    line('    if first_del != -1:', 'reuse'),
    line('        table[first_del] = Slot("OCCUPIED", key)'),
    line('        return True'),
    line('    return False  # table full or probe cycle', 'error'),
  ]);

  const insertCpp = compile([
    ...cppSlotPrelude(),
    line('bool insert(std::vector<Slot>& table, int key, int R) {'),
    line('    int m = static_cast<int>(table.size());'),
    line('    int h1 = ((key % m) + m) % m;', 'compute'),
    setupLine(strategy, 'cpp'),
    line('    int firstDel = -1;'),
    line('    for (int i = 0; i < m; ++i) {', 'loop'),
    probeFormula(strategy, 'cpp'),
    line('        if (table[idx].state == SlotState::OCCUPIED) {', 'collision'),
    line('            if (table[idx].key == key) return false;', 'duplicate'),
    line('        } else if (table[idx].state == SlotState::DELETED) {', 'tombstone'),
    line('            if (firstDel == -1) firstDel = idx;'),
    line('        } else {'),
    line('            int dest = (firstDel != -1) ? firstDel : idx;'),
    line('            table[dest] = {SlotState::OCCUPIED, key};', 'write'),
    line('            return true;'),
    line('        }'),
    line('    }'),
    line('    if (firstDel != -1) {', 'reuse'),
    line('        table[firstDel] = {SlotState::OCCUPIED, key};'),
    line('        return true;'),
    line('    }'),
    line('    return false; // table full or probe cycle', 'error'),
    line('}'),
  ]);

  const searchJs = compile([
    line('function search(table, key, m, R) {'),
    line('  const h1 = ((key % m) + m) % m;', 'compute'),
    setupLine(strategy, 'js'),
    line('  for (let i = 0; i < m; i++) {', 'loop'),
    probeFormula(strategy, 'js'),
    line('    if (table[idx].state === "EMPTY") return -1;', 'emptyStop'),
    line('    if (table[idx].state === "DELETED") continue;', 'tombstone'),
    line('    if (table[idx].key === key) return idx;', 'found'),
    line('  }'),
    line('  return -1;', 'exhausted'),
    line('}'),
  ]);

  const searchPython = compile([
    line('def search(table, key, m, R):'),
    line('    h1 = key % m', 'compute'),
    setupLine(strategy, 'python'),
    line('    for i in range(m):', 'loop'),
    probeFormula(strategy, 'python'),
    line('        if table[idx].state == "EMPTY": return -1', 'emptyStop'),
    line('        if table[idx].state == "DELETED": continue', 'tombstone'),
    line('        if table[idx].key == key: return idx', 'found'),
    line('    return -1', 'exhausted'),
  ]);

  const searchCpp = compile([
    ...cppSlotPrelude(),
    line('int search(const std::vector<Slot>& table, int key, int R) {'),
    line('    int m = static_cast<int>(table.size());'),
    line('    int h1 = ((key % m) + m) % m;', 'compute'),
    setupLine(strategy, 'cpp'),
    line('    for (int i = 0; i < m; ++i) {', 'loop'),
    probeFormula(strategy, 'cpp'),
    line('        if (table[idx].state == SlotState::EMPTY) return -1;', 'emptyStop'),
    line('        if (table[idx].state == SlotState::DELETED) continue;', 'tombstone'),
    line('        if (table[idx].key == key) return idx;', 'found'),
    line('    }'),
    line('    return -1;', 'exhausted'),
    line('}'),
  ]);

  const deleteJs = compile([
    line('function removeKey(table, key, m, R) {'),
    line('  const h1 = ((key % m) + m) % m;', 'compute'),
    setupLine(strategy, 'js'),
    line('  for (let i = 0; i < m; i++) {', 'loop'),
    probeFormula(strategy, 'js'),
    line('    if (table[idx].state === "EMPTY") return false;', 'emptyStop'),
    line('    if (table[idx].state === "DELETED") continue;', 'tombstone'),
    line('    if (table[idx].key === key) {', 'match'),
    line('      table[idx] = { state: "DELETED", key: null };', 'delete'),
    line('      return true;'),
    line('    }'),
    line('  }'),
    line('  return false;', 'exhausted'),
    line('}'),
  ]);

  const deletePython = compile([
    line('def remove_key(table, key, m, R):'),
    line('    h1 = key % m', 'compute'),
    setupLine(strategy, 'python'),
    line('    for i in range(m):', 'loop'),
    probeFormula(strategy, 'python'),
    line('        if table[idx].state == "EMPTY": return False', 'emptyStop'),
    line('        if table[idx].state == "DELETED": continue', 'tombstone'),
    line('        if table[idx].key == key:', 'match'),
    line('            table[idx] = Slot("DELETED", None)', 'delete'),
    line('            return True'),
    line('    return False', 'exhausted'),
  ]);

  const deleteCpp = compile([
    ...cppSlotPrelude(),
    line('bool removeKey(std::vector<Slot>& table, int key, int R) {'),
    line('    int m = static_cast<int>(table.size());'),
    line('    int h1 = ((key % m) + m) % m;', 'compute'),
    setupLine(strategy, 'cpp'),
    line('    for (int i = 0; i < m; ++i) {', 'loop'),
    probeFormula(strategy, 'cpp'),
    line('        if (table[idx].state == SlotState::EMPTY) return false;', 'emptyStop'),
    line('        if (table[idx].state == SlotState::DELETED) continue;', 'tombstone'),
    line('        if (table[idx].key == key) {', 'match'),
    line('            table[idx] = {SlotState::DELETED, 0};', 'delete'),
    line('            return true;'),
    line('        }'),
    line('    }'),
    line('    return false;', 'exhausted'),
    line('}'),
  ]);

  const rehashJs = compile([
    line('function rehash(oldTable, newM) {'),
    line('  const fresh = Array.from({ length: newM }, () => ({ state: "EMPTY", key: null }));', 'start'),
    line('  for (const slot of oldTable) {'),
    line('    if (slot.state === "OCCUPIED") {'),
    line('      insert(fresh, slot.key, newM, prevPrime(newM));', 'move'),
    line('    }'),
    line('  }'),
    line('  return fresh; // all tombstones purged', 'done'),
    line('}'),
  ]);

  const rehashPython = compile([
    line('def rehash(old_table, new_m):'),
    line('    fresh = [Slot("EMPTY", None) for _ in range(new_m)]', 'start'),
    line('    for slot in old_table:'),
    line('        if slot.state == "OCCUPIED":'),
    line('            insert(fresh, slot.key, new_m, prev_prime(new_m))', 'move'),
    line('    return fresh  # all tombstones purged', 'done'),
  ]);

  const rehashCpp = compile([
    ...cppSlotPrelude(),
    line('std::vector<Slot> rehash(const std::vector<Slot>& oldTable, int newM, int newR) {'),
    line('    std::vector<Slot> fresh(newM);', 'start'),
    line('    for (const auto& slot : oldTable) {'),
    line('        if (slot.state == SlotState::OCCUPIED) {'),
    line('            insert(fresh, slot.key, newR);', 'move'),
    line('        }'),
    line('    }'),
    line('    return fresh; // all tombstones purged', 'done'),
    line('}'),
  ]);

  return {
    insert: { js: insertJs, python: insertPython, cpp: insertCpp },
    search: { js: searchJs, python: searchPython, cpp: searchCpp },
    delete: { js: deleteJs, python: deletePython, cpp: deleteCpp },
    rehash: { js: rehashJs, python: rehashPython, cpp: rehashCpp },
  };
}

// ── Separate chaining ───────────────────────────────────────────────────────
// Chains use a list per bucket, so there is no tombstone or probe index.

const CHAINING = {
  insert: {
    js: compile([
      line('function insert(buckets, key, m) {'),
      line('  const idx = ((key % m) + m) % m;', 'compute'),
      line('  const chain = buckets[idx];'),
      line('  for (const item of chain) {', 'probe'),
      line('    if (item === key) return false; // duplicate', 'duplicate'),
      line('  }'),
      line('  chain.push(key);', 'write'),
      line('  return true;'),
      line('}'),
    ]),
    python: compile([
      line('def insert(buckets, key, m):'),
      line('    idx = key % m', 'compute'),
      line('    chain = buckets[idx]'),
      line('    for item in chain:', 'probe'),
      line('        if item == key: return False  # duplicate', 'duplicate'),
      line('    chain.append(key)', 'write'),
      line('    return True'),
    ]),
    cpp: compile([
      line('#include <list>'),
      line('#include <vector>'),
      line('bool insert(std::vector<std::list<int>>& buckets, int key) {'),
      line('    int m = static_cast<int>(buckets.size());'),
      line('    int idx = ((key % m) + m) % m;', 'compute'),
      line('    for (int item : buckets[idx]) {', 'probe'),
      line('        if (item == key) return false; // duplicate', 'duplicate'),
      line('    }'),
      line('    buckets[idx].push_back(key);', 'write'),
      line('    return true;'),
      line('}'),
    ]),
  },
  search: {
    js: compile([
      line('function search(buckets, key, m) {'),
      line('  const idx = ((key % m) + m) % m;', 'compute'),
      line('  for (const item of buckets[idx]) {', 'probe'),
      line('    if (item === key) return idx;', 'found'),
      line('  }'),
      line('  return -1;', 'notFound'),
      line('}'),
    ]),
    python: compile([
      line('def search(buckets, key, m):'),
      line('    idx = key % m', 'compute'),
      line('    for item in buckets[idx]:', 'probe'),
      line('        if item == key: return idx', 'found'),
      line('    return -1', 'notFound'),
    ]),
    cpp: compile([
      line('#include <list>'),
      line('#include <vector>'),
      line('int search(const std::vector<std::list<int>>& buckets, int key) {'),
      line('    int m = static_cast<int>(buckets.size());'),
      line('    int idx = ((key % m) + m) % m;', 'compute'),
      line('    for (int item : buckets[idx]) {', 'probe'),
      line('        if (item == key) return idx;', 'found'),
      line('    }'),
      line('    return -1;', 'notFound'),
      line('}'),
    ]),
  },
  delete: {
    js: compile([
      line('function removeKey(buckets, key, m) {'),
      line('  const idx = ((key % m) + m) % m;', 'compute'),
      line('  const chain = buckets[idx];'),
      line('  for (let i = 0; i < chain.length; i++) {', 'probe'),
      line('    if (chain[i] === key) {'),
      line('      chain.splice(i, 1);', 'delete'),
      line('      return true;'),
      line('    }'),
      line('  }'),
      line('  return false;', 'notFound'),
      line('}'),
    ]),
    python: compile([
      line('def remove_key(buckets, key, m):'),
      line('    idx = key % m', 'compute'),
      line('    chain = buckets[idx]'),
      line('    for i, item in enumerate(chain):', 'probe'),
      line('        if item == key:'),
      line('            chain.pop(i)', 'delete'),
      line('            return True'),
      line('    return False', 'notFound'),
    ]),
    cpp: compile([
      line('#include <list>'),
      line('#include <vector>'),
      line('bool removeKey(std::vector<std::list<int>>& buckets, int key) {'),
      line('    int m = static_cast<int>(buckets.size());'),
      line('    int idx = ((key % m) + m) % m;', 'compute'),
      line('    auto& chain = buckets[idx];'),
      line('    for (auto it = chain.begin(); it != chain.end(); ++it) {', 'probe'),
      line('        if (*it == key) {'),
      line('            chain.erase(it);', 'delete'),
      line('            return true;'),
      line('        }'),
      line('    }'),
      line('    return false;', 'notFound'),
      line('}'),
    ]),
  },
  rehash: {
    js: compile([
      line('function rehash(oldBuckets, newM) {'),
      line('  const fresh = Array.from({ length: newM }, () => []);', 'start'),
      line('  for (const chain of oldBuckets) {'),
      line('    for (const key of chain) {'),
      line('      fresh[((key % newM) + newM) % newM].push(key);', 'move'),
      line('    }'),
      line('  }'),
      line('  return fresh;', 'done'),
      line('}'),
    ]),
    python: compile([
      line('def rehash(old_buckets, new_m):'),
      line('    fresh = [[] for _ in range(new_m)]', 'start'),
      line('    for chain in old_buckets:'),
      line('        for key in chain:'),
      line('            fresh[key % new_m].append(key)', 'move'),
      line('    return fresh', 'done'),
    ]),
    cpp: compile([
      line('#include <list>'),
      line('#include <vector>'),
      line('std::vector<std::list<int>> rehash(const std::vector<std::list<int>>& oldBuckets, int newM) {'),
      line('    std::vector<std::list<int>> fresh(newM);', 'start'),
      line('    for (const auto& chain : oldBuckets) {'),
      line('        for (int key : chain) {'),
      line('            fresh[((key % newM) + newM) % newM].push_back(key);', 'move'),
      line('        }'),
      line('    }'),
      line('    return fresh;', 'done'),
      line('}'),
    ]),
  },
};

/**
 * @param {Record<string, Record<Lang, CompiledListing>>} built
 * @returns {{ snippets: Record<string, Record<Lang, string[]>>, marks: Record<string, Record<Lang, Record<string, number>>> }}
 */
function splitBuilt(built: Record<string, Record<string, CompiledListing>>) {
  /** @type {Record<string, Record<Lang, string[]>>} */
  const snippets: Record<string, Record<string, string[]>> = {};
  /** @type {Record<string, Record<Lang, Record<string, number>>>} */
  const marks: Record<string, Record<string, Record<string, number>>> = {};
  for (const op of HASH_OPS) {
    snippets[op] = {};
    marks[op] = {};
    for (const lang of (['js', 'python', 'cpp'] as const)) {
      snippets[op][lang] = built[op][lang].lines;
      marks[op][lang] = built[op][lang].marks;
    }
  }
  return { snippets, marks };
}

function buildStrategy(strategy: string) {
  return splitBuilt(strategy === 'chaining' ? CHAINING : buildOpenAddressing(strategy));
}

const chaining = buildStrategy('chaining');
const linear = buildStrategy('linear');
const quadratic = buildStrategy('quadratic');
const double = buildStrategy('double');

/** Rendered lines per strategy, operation and language. */
export const HASH_CODE_SNIPPETS = Object.freeze({
  chaining: chaining.snippets,
  linear: linear.snippets,
  quadratic: quadratic.snippets,
  double: double.snippets,
});

/** Marker → line index maps behind {@link HASH_CODE_SNIPPETS}. */
export const HASH_CODE_MARKS = Object.freeze({
  chaining: chaining.marks,
  linear: linear.marks,
  quadratic: quadratic.marks,
  double: double.marks,
});

/**
 * Line numbers for one semantic marker, one per language.
 *
 * @param {string} strategy
 * @param {string} op
 * @param {string} marker
 * @returns {{ js: number, python: number, cpp: number }}
 */
export function codeLinesFor(strategy: string, op: string, marker: string) {
  const safeStrategy = HASH_STRATEGIES.includes(strategy) ? strategy : 'linear';
  const safeOp = HASH_OPS.includes(op) ? op : 'insert';
  const perLang = (HASH_CODE_MARKS as Record<string, Record<string, Record<string, Record<string, number>>>>)[safeStrategy][safeOp];
  return {
    js: perLang.js[marker] ?? 0,
    python: perLang.python[marker] ?? 0,
    cpp: perLang.cpp[marker] ?? 0,
  };
}

/**
 * Joined listings for `CodePanel`.
 *
 * @param {string} strategy
 * @param {string} op
 * @returns {{ js: string, python: string, cpp: string }}
 */
export function getHashCodeByLang(strategy: string, op: string) {
  const safeStrategy = HASH_STRATEGIES.includes(strategy) ? strategy : 'linear';
  const safeOp = HASH_OPS.includes(op) ? op : 'insert';
  const entry = (HASH_CODE_SNIPPETS as Record<string, Record<string, Record<string, string[]>>>)[safeStrategy][safeOp];
  return {
    js: entry.js.join('\n'),
    python: entry.python.join('\n'),
    cpp: entry.cpp.join('\n'),
  };
}
