// @ts-check

// ── Synchronized code listings (C++ fstream, Python, JavaScript) ────────────
// Every operation exposes aligned line markers across the three languages
// supported by AlgoVs's shared CodePanel (`cpp`, `python`, `js`).

export const FILE_CODE_LANGS = Object.freeze(['cpp', 'python', 'js']);

/**
 * @typedef {{ cpp: string[], python: string[], js: string[], markers: Record<string, number> }} OpListing
 */

/** @type {Record<string, OpListing>} */
const LISTINGS = Object.freeze({
  insert: {
    cpp: [
      '#include <fstream>',
      'long insertRecord(std::fstream& dataFile, const Record& rec) {',
      '  std::string bytes = packFields(rec, fieldMode); // RAM buffer',
      '  long prev = -1, cur = readAvailHeader(dataFile);',
      '  while (cur != -1) { // walk * AVAIL LIST (First/Best/Worst-Fit)',
      '    AvailNode hole = readTombstone(dataFile, cur);',
      '    if (hole.size >= bytes.size()) { unlinkAvail(prev, hole.next); break; }',
      '    prev = cur; cur = hole.next;',
      '  }',
      '  long offset = (cur != -1) ? cur : seekEnd(dataFile);',
      '  dataFile.seekp(offset); dataFile.write(bytes.data(), bytes.size());',
      '  handleRemainder(dataFile, offset, hole.size, bytes.size(), remPolicy);',
      '  primaryIndex.insertSorted(rec.pk, offset);',
      '  secondaryIndex.prependLink(rec.composer, binding == LATE ? rec.pk : offset);',
      '  return offset;',
      '}',
    ],
    python: [
      'def insert_record(data_file, rec, field_mode, rem_policy, binding):',
      '    raw = pack_fields(rec, field_mode)  # pack into RAM buffer',
      '    prev, cur = -1, read_avail_header(data_file)',
      '    hole = None',
      '    while cur != -1:  # walk * AVAIL LIST (First/Best/Worst-Fit)',
      '        node = read_tombstone(data_file, cur)',
      '        if node.size >= len(raw): hole = node; unlink_avail(prev, node.next); break',
      '        prev, cur = cur, node.next',
      '    offset = hole.offset if hole else seek_eof(data_file)',
      '    data_file.seek(offset); data_file.write(raw)',
      '    handle_remainder(data_file, offset, hole, len(raw), rem_policy)',
      '    primary_index.insert_sorted(rec.pk, offset)',
      '    secondary_index.prepend_link(rec.composer, rec.pk if binding == "late" else offset)',
      '    return offset',
    ],
    js: [
      'function insertRecord(dataFile, rec, fieldMode, remPolicy, binding) {',
      '  const bytes = packFields(rec, fieldMode); // RAM buffer',
      '  let prev = -1, cur = readAvailHeader(dataFile), hole = null;',
      '  while (cur !== -1) { // walk * AVAIL LIST (First/Best/Worst-Fit)',
      '    const node = readTombstone(dataFile, cur);',
      '    if (node.size >= bytes.length) { hole = node; unlinkAvail(prev, node.next); break; }',
      '    prev = cur; cur = node.next;',
      '  }',
      '  const offset = hole ? hole.offset : dataFile.byteLength;',
      '  writeAt(dataFile, offset, bytes);',
      '  handleRemainder(dataFile, offset, hole, bytes.length, remPolicy);',
      '  insertPrimarySorted(primaryIndex, rec.pk, offset);',
      '  prependSecondaryLink(secIndex, labelList, rec.composer, binding === "late" ? rec.pk : offset);',
      '  return offset;',
      '}',
    ],
    markers: {
      pack: 2,
      walk: 4,
      check: 6,
      write: 10,
      remainder: 11,
      index: 12,
      done: 13,
    },
  },
  delete: {
    cpp: [
      '#include <fstream>',
      'void deleteRecord(std::fstream& dataFile, Slot& slot) {',
      '  long offset = binarySearch(primaryIndex, slot.pk);',
      '  setSyncFlag(primaryIndex, DIRTY); // modification in progress',
      '  long oldHead = readAvailHeader(dataFile);',
      '  std::string mark = "*" + std::to_string(oldHead) + "|" + std::to_string(slot.size) + "|";',
      '  dataFile.seekp(offset); dataFile.write(mark.data(), mark.size());',
      '  writeAvailHeader(dataFile, reorderAvail(offset, fitStrategy));',
      '  primaryIndex.erase(slot.pk); // Late binding blocks stale sec reads',
      '  if (binding == EARLY) purgeSecondaryRef(secIndex, labelList, slot.pk);',
      '  setSyncFlag(primaryIndex, SYNCED);',
      '}',
    ],
    python: [
      'def delete_record(data_file, slot, fit_strategy, binding):',
      '    offset = binary_search(primary_index, slot.pk)',
      '    set_sync_flag(primary_index, "DIRTY")  # write in progress',
      '    old_head = read_avail_header(data_file)',
      '    mark = f"*{old_head}|{slot.size}|".encode()',
      '    data_file.seek(offset); data_file.write(mark)',
      '    write_avail_header(data_file, reorder_avail(offset, fit_strategy))',
      '    primary_index.remove(slot.pk)  # Late binding blocks stale reads',
      '    if binding == "early": purge_secondary_ref(sec_index, label_list, slot.pk)',
      '    set_sync_flag(primary_index, "SYNCED")',
    ],
    js: [
      'function deleteRecord(dataFile, slot, fitStrategy, binding) {',
      '  const offset = binarySearch(primaryIndex, slot.pk);',
      '  setSyncFlag(primaryIndex, "DIRTY"); // write in progress',
      '  const oldHead = readAvailHeader(dataFile);',
      '  const mark = `*${oldHead}|${slot.size}|`;',
      '  writeAt(dataFile, offset, mark);',
      '  writeAvailHeader(dataFile, reorderAvail(offset, fitStrategy));',
      '  removeFromPrimaryIndex(primaryIndex, slot.pk);',
      '  if (binding === "early") purgeSecondaryRef(secIndex, labelList, slot.pk);',
      '  setSyncFlag(primaryIndex, "SYNCED");',
      '}',
    ],
    markers: {
      locate: 2,
      tombstone: 6,
      index: 8,
      done: 9,
    },
  },
  update: {
    cpp: [
      '#include <fstream>',
      'void updateRecord(std::fstream& dataFile, Slot& slot, const Record& next) {',
      '  std::string bytes = packFields(next, fieldMode);',
      '  if (bytes.size() <= slot.size) {',
      '    dataFile.seekp(slot.offset); writePadded(dataFile, bytes, slot.size);',
      '    if (next.composer != slot.composer) updateSecondary(slot.pk, next.composer);',
      '    return; // in-place update: Primary Index offset unchanged!',
      '  }',
      '  deleteSlotToAvail(dataFile, slot); // record grew -> relocate',
      '  long newOff = allocateAndWrite(dataFile, bytes, fitStrategy);',
      '  primaryIndex.updateOffset(slot.pk, newOff); // Late binding stays valid!',
      '  if (binding == EARLY) rewriteSecondaryOffset(labelList, slot.pk, newOff);',
      '}',
    ],
    python: [
      'def update_record(data_file, slot, updated, field_mode, binding):',
      '    raw = pack_fields(updated, field_mode)',
      '    if len(raw) <= slot.size:',
      '        data_file.seek(slot.offset); write_padded(data_file, raw, slot.size)',
      '        if updated.composer != slot.composer: update_secondary(slot.pk, updated.composer)',
      '        return  # in-place update keeps Primary offset unchanged',
      '    delete_slot_to_avail(data_file, slot)  # record grew -> relocate',
      '    new_off = allocate_and_write(data_file, raw)',
      '    primary_index.update_offset(slot.pk, new_off)  # Late binding stays valid',
      '    if binding == "early": rewrite_secondary_offset(label_list, slot.pk, new_off)',
    ],
    js: [
      'function updateRecord(dataFile, slot, updated, fieldMode, binding) {',
      '  const bytes = packFields(updated, fieldMode);',
      '  if (bytes.length <= slot.size) {',
      '    writePadded(dataFile, slot.offset, bytes, slot.size);',
      '    if (updated.composer !== slot.composer) updateSecondary(slot.pk, updated.composer);',
      '    return; // in-place update keeps Primary offset unchanged',
      '  }',
      '  deleteSlotToAvail(dataFile, slot); // record grew -> relocate',
      '  const newOff = allocateAndWrite(dataFile, bytes);',
      '  updatePrimaryOffset(primaryIndex, slot.pk, newOff);',
      '  if (binding === "early") rewriteSecondaryOffset(labelList, slot.pk, newOff);',
      '}',
    ],
    markers: {
      pack: 2,
      inPlace: 4,
      relocate: 8,
      allocate: 9,
      index: 10,
    },
  },
  searchPk: {
    cpp: [
      '#include <fstream>',
      'Record searchByPrimaryKey(std::fstream& dataFile, const std::string& pk) {',
      '  int lo = 0, hi = (int)primaryIndex.size() - 1;',
      '  while (lo <= hi) { // O(log n) binary search in RAM',
      '    int mid = lo + (hi - lo) / 2;',
      '    if (primaryIndex[mid].pk == pk) {',
      '      dataFile.seekg(primaryIndex[mid].offset); // 1 direct disk seek!',
      '      return readRecord(dataFile);',
      '    }',
      '    (primaryIndex[mid].pk < pk) ? (lo = mid + 1) : (hi = mid - 1);',
      '  }',
      '  return NOT_FOUND;',
      '}',
    ],
    python: [
      'def search_by_primary_key(data_file, pk):',
      '    lo, hi = 0, len(primary_index) - 1',
      '    while lo <= hi:  # O(log n) binary search in RAM',
      '        mid = (lo + hi) // 2',
      '        if primary_index[mid].pk == pk:',
      '            data_file.seek(primary_index[mid].offset)  # 1 direct disk seek',
      '            return read_record(data_file)',
      '        if primary_index[mid].pk < pk: lo = mid + 1',
      '        else: hi = mid - 1',
      '    return None',
    ],
    js: [
      'function searchByPrimaryKey(dataFile, pk) {',
      '  let lo = 0, hi = primaryIndex.length - 1;',
      '  while (lo <= hi) { // O(log n) binary search in RAM',
      '    const mid = (lo + hi) >> 1;',
      '    if (primaryIndex[mid].pk === pk) {',
      '      return readRecordAt(dataFile, primaryIndex[mid].offset); // 1 seek!',
      '    }',
      '    if (primaryIndex[mid].pk < pk) lo = mid + 1;',
      '    else hi = mid - 1;',
      '  }',
      '  return null;',
      '}',
    ],
    markers: {
      probe: 4,
      found: 5,
      seek: 6,
      miss: 10,
    },
  },
  searchSec: {
    cpp: [
      '#include <fstream>',
      'std::vector<Record> searchByComposer(std::fstream& dataFile, const std::string& key) {',
      '  int idx = findSecondaryHead(secIndex, key);',
      '  std::vector<Record> results;',
      '  while (idx != -1) { // walk Label ID List chain',
      '    LabelNode node = labelList[idx];',
      '    long off = (binding == LATE) ? binarySearch(primaryIndex, node.pk) : node.offset;',
      '    if (off != -1) { dataFile.seekg(off); results.push_back(readRecord(dataFile)); }',
      '    idx = node.next;',
      '  }',
      '  return results;',
      '}',
    ],
    python: [
      'def search_by_composer(data_file, key, binding):',
      '    idx = find_secondary_head(sec_index, key)',
      '    results = []',
      '    while idx != -1:  # walk Label ID List chain',
      '        node = label_list[idx]',
      '        off = binary_search(primary_index, node.pk) if binding == "late" else node.offset',
      '        if off != -1: data_file.seek(off); results.append(read_record(data_file))',
      '        idx = node.next',
      '    return results',
    ],
    js: [
      'function searchByComposer(dataFile, key, binding) {',
      '  let idx = findSecondaryHead(secIndex, key);',
      '  const results = [];',
      '  while (idx !== -1) { // walk Label ID List chain',
      '    const node = labelList[idx];',
      '    const off = binding === "late" ? binarySearch(primaryIndex, node.pk) : node.offset;',
      '    if (off !== -1) results.push(readRecordAt(dataFile, off));',
      '    idx = node.next;',
      '  }',
      '  return results;',
      '}',
    ],
    markers: {
      head: 2,
      walk: 4,
      verify: 6,
      seek: 7,
      done: 9,
    },
  },
  seqScan: {
    cpp: [
      '#include <fstream>',
      'void sequentialScan(std::fstream& dataFile) {',
      '  dataFile.seekg(0);',
      '  while (Slot slot = readNextSlot(dataFile)) {',
      '    if (slot.firstByte == \'*\') continue; // skip deleted AVAIL slot',
      '    emitRecord(slot); // active record read',
      '  }',
      '}',
    ],
    python: [
      'def sequential_scan(data_file):',
      '    data_file.seek(0)',
      '    for slot in iter_slots(data_file):',
      '        if slot.starts_with("*"): continue  # skip deleted AVAIL slot',
      '        emit_record(slot)  # active record read',
    ],
    js: [
      'function sequentialScan(dataFile) {',
      '  for (const slot of iterSlots(dataFile)) {',
      '    if (slot.deleted) continue; // starts with "*" -> skip!',
      '    emitRecord(slot); // active record read',
      '  }',
      '}',
    ],
    markers: {
      skip: 3,
      read: 4,
    },
  },
  coalesce: {
    cpp: [
      '#include <fstream>',
      'void coalesceAdjacentHoles(std::fstream& dataFile) {',
      '  for (size_t i = 0; i + 1 < slots.size(); ) {',
      '    if (slots[i].deleted && slots[i + 1].deleted) {',
      '      slots[i].size += slots[i + 1].size; // merge contiguous * holes',
      '      slots.erase(slots.begin() + i + 1);',
      '    } else ++i;',
      '  }',
      '  writeAvailHeader(dataFile, reorderAvail(slots, fitStrategy));',
      '}',
    ],
    python: [
      'def coalesce_adjacent_holes(slots, fit_strategy):',
      '    i = 0',
      '    while i + 1 < len(slots):',
      '        if slots[i].deleted and slots[i + 1].deleted:',
      '            slots[i].size += slots[i + 1].size  # merge contiguous * holes',
      '            slots.pop(i + 1)',
      '        else: i += 1',
      '    return reorder_avail(slots, fit_strategy)',
    ],
    js: [
      'function coalesceAdjacentHoles(slots, fitStrategy) {',
      '  for (let i = 0; i + 1 < slots.length; ) {',
      '    if (slots[i].deleted && slots[i + 1].deleted) {',
      '      slots[i].size += slots[i + 1].size; // merge contiguous * holes',
      '      slots.splice(i + 1, 1);',
      '    } else i += 1;',
      '  }',
      '  return reorderAvail(slots, fitStrategy);',
      '}',
    ],
    markers: {
      scan: 2,
      merge: 4,
      done: 7,
    },
  },
  compact: {
    cpp: [
      '#include <fstream>',
      'void compactFile(std::fstream& dataFile) {',
      '  setSyncFlag(primaryIndex, DIRTY);',
      '  long writeCursor = 0;',
      '  for (const Slot& slot : slots) {',
      '    if (slot.deleted) continue; // drop * hole and internal padding',
      '    writeTight(dataFile, writeCursor, slot);',
      '    primaryIndex.updateOffset(slot.pk, writeCursor);',
      '    writeCursor += slot.rawSize;',
      '  }',
      '  writeAvailHeader(dataFile, -1); // 0 holes remaining',
      '  if (binding == EARLY) rebuildSecondaryOffsets(secIndex, labelList);',
      '  setSyncFlag(primaryIndex, SYNCED);',
      '}',
    ],
    python: [
      'def compact_file(data_file, binding):',
      '    set_sync_flag(primary_index, "DIRTY")',
      '    cursor = 0',
      '    for slot in slots:',
      '        if slot.deleted: continue  # drop * hole and internal padding',
      '        write_tight(data_file, cursor, slot)',
      '        primary_index.update_offset(slot.pk, cursor)',
      '        cursor += slot.raw_size',
      '    write_avail_header(data_file, -1)  # 0 holes remaining',
      '    if binding == "early": rebuild_secondary_offsets(sec_index, label_list)',
      '    set_sync_flag(primary_index, "SYNCED")',
    ],
    js: [
      'function compactFile(dataFile, binding) {',
      '  setSyncFlag(primaryIndex, "DIRTY");',
      '  let cursor = 0;',
      '  for (const slot of slots) {',
      '    if (slot.deleted) continue; // drop * hole and internal padding',
      '    writeTight(dataFile, cursor, slot);',
      '    updatePrimaryOffset(primaryIndex, slot.pk, cursor);',
      '    cursor += slot.rawSize;',
      '  }',
      '  writeAvailHeader(dataFile, -1); // 0 holes remaining',
      '  if (binding === "early") rebuildSecondaryOffsets(secIndex, labelList);',
      '  setSyncFlag(primaryIndex, "SYNCED");',
      '}',
    ],
    markers: {
      start: 2,
      rewrite: 6,
      done: 10,
    },
  },
  rebuildSec: {
    cpp: [
      '#include <fstream>',
      'void rebuildSecondaryIndex(const std::vector<Slot>& slots) {',
      '  secIndex.clear(); labelList.clear();',
      '  for (const Slot& s : liveSlots(slots)) {',
      '    prependLink(secIndex, labelList, s.composer, binding == LATE ? s.pk : s.offset);',
      '  }',
      '}',
    ],
    python: [
      'def rebuild_secondary_index(slots, binding):',
      '    sec_index.clear(); label_list.clear()',
      '    for s in live_slots(slots):',
      '        prepend_link(sec_index, label_list, s.composer, s.pk if binding == "late" else s.offset)',
    ],
    js: [
      'function rebuildSecondaryIndex(slots, binding) {',
      '  const { secIndexRows, labelList } = buildSecondaryStructures(slots, binding);',
      '  return { secIndexRows, labelList }; // stale Late-Binding nodes purged',
      '}',
    ],
    markers: {
      rebuild: 1,
      done: 2,
    },
  },
});

/**
 * Clamp a marker line index into the valid line range of a given language snippet.
 *
 * @param {string} op
 * @param {string} marker
 * @returns {{ cpp: number, python: number, js: number }}
 */
export function codeLinesFor(op: string, marker: string) {
  const entry = (LISTINGS as Record<string, { cpp: string[]; python: string[]; js: string[]; markers: Record<string, number> }>)[op] ?? LISTINGS.insert;
  const raw = entry.markers[marker] ?? 0;
  return {
    cpp: Math.min(raw, entry.cpp.length - 1),
    python: Math.min(raw, entry.python.length - 1),
    js: Math.min(raw, entry.js.length - 1),
  };
}

/**
 * Return `{ cpp, python, js }` joined code strings for `CodePanel`.
 *
 * @param {string} op
 * @returns {{ cpp: string, python: string, js: string }}
 */
export function getFileCodeByLang(op: string) {
  const entry = (LISTINGS as Record<string, { cpp: string[]; python: string[]; js: string[]; markers: Record<string, number> }>)[op] ?? LISTINGS.insert;
  return {
    cpp: entry.cpp.join('\n'),
    python: entry.python.join('\n'),
    js: entry.js.join('\n'),
  };
}

/**
 * Expose raw line arrays for bounds-checking unit tests.
 *
 * @param {string} op
 * @returns {OpListing}
 */
export function getFileListing(op: string) {
  return (LISTINGS as Record<string, { cpp: string[]; python: string[]; js: string[]; markers: Record<string, number> }>)[op] ?? LISTINGS.insert;
}
