// Full segment-tree listings for the code panel. Every implementation keeps the
// same method order (combine, apply, push, build, query, point update, lazy
// range update, naive range update) so the helper extractor finds each one.
export const SEGMENT_TREE_IMPLEMENTATION = {
  js: `// Segment tree with lazy range-add propagation (4n capacity, 1-indexed nodes).
class SegmentTree {
  constructor(values, mode = 'sum') {
    this.values = [...values];
    this.n = values.length;
    this.mode = mode;
    this.size = 1;
    while (this.size < this.n) this.size *= 2;
    this.capacity = 4 * this.n;
    this.tree = new Array(2 * this.size).fill(this.identity());
    this.lazy = new Array(2 * this.size).fill(0);
  }
  identity() {
    return this.mode === 'sum' ? 0 : this.mode === 'min' ? Infinity : -Infinity;
  }
  combine(a, b) {
    if (this.mode === 'min') return Math.min(a, b);
    if (this.mode === 'max') return Math.max(a, b);
    return a + b;
  }
  apply(node, l, r, delta) {
    this.tree[node] += this.mode === 'sum' ? delta * (r - l + 1) : delta;
    if (l !== r) this.lazy[node] += delta;
  }
  push(node, l, r) {
    if (this.lazy[node] === 0 || l === r) return;
    const mid = (l + r) >> 1;
    this.apply(node * 2, l, mid, this.lazy[node]);
    this.apply(node * 2 + 1, mid + 1, r, this.lazy[node]);
    this.lazy[node] = 0;
  }
  build(node = 1, l = 0, r = this.size - 1) {
    if (l === r) {
      this.tree[node] = l < this.n ? this.values[l] : this.identity();
      return;
    }
    const mid = (l + r) >> 1;
    this.build(node * 2, l, mid);
    this.build(node * 2 + 1, mid + 1, r);
    this.tree[node] = this.combine(this.tree[node * 2], this.tree[node * 2 + 1]);
  }
  query(node, l, r, ql, qr) {
    if (qr < l || r < ql) return this.identity();
    if (ql <= l && r <= qr) return this.tree[node];
    this.push(node, l, r);
    const mid = (l + r) >> 1;
    return this.combine(
      this.query(node * 2, l, mid, ql, qr),
      this.query(node * 2 + 1, mid + 1, r, ql, qr),
    );
  }
  pointUpdate(node, l, r, index, value) {
    if (l === r) {
      this.tree[node] = value;
      return;
    }
    this.push(node, l, r);
    const mid = (l + r) >> 1;
    if (index <= mid) this.pointUpdate(node * 2, l, mid, index, value);
    else this.pointUpdate(node * 2 + 1, mid + 1, r, index, value);
    this.tree[node] = this.combine(this.tree[node * 2], this.tree[node * 2 + 1]);
  }
  rangeUpdate(node, l, r, ql, qr, delta) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) {
      this.apply(node, l, r, delta);
      return;
    }
    this.push(node, l, r);
    const mid = (l + r) >> 1;
    this.rangeUpdate(node * 2, l, mid, ql, qr, delta);
    this.rangeUpdate(node * 2 + 1, mid + 1, r, ql, qr, delta);
    this.tree[node] = this.combine(this.tree[node * 2], this.tree[node * 2 + 1]);
  }
  rangeUpdateNaive(node, l, r, ql, qr, delta) {
    if (qr < l || r < ql) return;
    if (l === r) {
      this.tree[node] += delta;
      return;
    }
    const mid = (l + r) >> 1;
    this.rangeUpdateNaive(node * 2, l, mid, ql, qr, delta);
    this.rangeUpdateNaive(node * 2 + 1, mid + 1, r, ql, qr, delta);
    this.tree[node] = this.combine(this.tree[node * 2], this.tree[node * 2 + 1]);
  }
}`,
  python: `class SegmentTree:
    def __init__(self, values, mode="sum"):
        self.values = list(values)
        self.n = len(values)
        self.mode = mode
        self.size = 1
        while self.size < self.n:
            self.size *= 2
        self.capacity = 4 * self.n
        self.tree = [self.identity()] * (2 * self.size)
        self.lazy = [0] * (2 * self.size)
    def identity(self):
        if self.mode == "sum": return 0
        return float("inf") if self.mode == "min" else float("-inf")
    def merge(self, a, b):
        if self.mode == "min": return min(a, b)
        if self.mode == "max": return max(a, b)
        return a + b
    def apply(self, node, l, r, delta):
        self.tree[node] += delta * (r - l + 1) if self.mode == "sum" else delta
        if l != r: self.lazy[node] += delta
    def push(self, node, l, r):
        if self.lazy[node] == 0 or l == r: return
        mid = (l + r) // 2
        self.apply(node * 2, l, mid, self.lazy[node])
        self.apply(node * 2 + 1, mid + 1, r, self.lazy[node])
        self.lazy[node] = 0
    def build(self, node=1, l=0, r=None):
        r = self.size - 1 if r is None else r
        if l == r:
            self.tree[node] = self.values[l] if l < self.n else self.identity()
            return
        mid = (l + r) // 2
        self.build(node * 2, l, mid)
        self.build(node * 2 + 1, mid + 1, r)
        self.tree[node] = self.merge(self.tree[node * 2], self.tree[node * 2 + 1])
    def query(self, node, l, r, ql, qr):
        if qr < l or r < ql: return self.identity()
        if ql <= l and r <= qr: return self.tree[node]
        self.push(node, l, r)
        mid = (l + r) // 2
        return self.merge(self.query(node * 2, l, mid, ql, qr), self.query(node * 2 + 1, mid + 1, r, ql, qr))
    def point_update(self, node, l, r, index, value):
        if l == r:
            self.tree[node] = value
            return
        self.push(node, l, r)
        mid = (l + r) // 2
        if index <= mid: self.point_update(node * 2, l, mid, index, value)
        else: self.point_update(node * 2 + 1, mid + 1, r, index, value)
        self.tree[node] = self.merge(self.tree[node * 2], self.tree[node * 2 + 1])
    def range_update(self, node, l, r, ql, qr, delta):
        if qr < l or r < ql: return
        if ql <= l and r <= qr:
            self.apply(node, l, r, delta)
            return
        self.push(node, l, r)
        mid = (l + r) // 2
        self.range_update(node * 2, l, mid, ql, qr, delta)
        self.range_update(node * 2 + 1, mid + 1, r, ql, qr, delta)
        self.tree[node] = self.merge(self.tree[node * 2], self.tree[node * 2 + 1])
    def range_update_naive(self, node, l, r, ql, qr, delta):
        if qr < l or r < ql: return
        if l == r:
            self.tree[node] += delta
            return
        mid = (l + r) // 2
        self.range_update_naive(node * 2, l, mid, ql, qr, delta)
        self.range_update_naive(node * 2 + 1, mid + 1, r, ql, qr, delta)
        self.tree[node] = self.merge(self.tree[node * 2], self.tree[node * 2 + 1])`,
  cpp: `#include <algorithm>
#include <limits>
#include <string>
#include <vector>
class SegmentTree {
  int n, m; std::string mode;
  std::vector<long long> tree, lazy;
  long long identity() const { return mode == "sum" ? 0 : mode == "min" ? LLONG_MAX : LLONG_MIN; }
  long long combine(long long a, long long b) const { return mode == "min" ? std::min(a, b) : mode == "max" ? std::max(a, b) : a + b; }
  void apply(int node, int l, int r, long long delta) {
    tree[node] += mode == "sum" ? delta * (r - l + 1) : delta;
    if (l != r) lazy[node] += delta;
  }
  void push(int node, int l, int r) {
    if (lazy[node] == 0 || l == r) return;
    int mid = (l + r) >> 1;
    apply(node * 2, l, mid, lazy[node]);
    apply(node * 2 + 1, mid + 1, r, lazy[node]);
    lazy[node] = 0;
  }
  void build(int node, int l, int r, const std::vector<long long>& values) {
    if (l == r) { tree[node] = l < n ? values[l] : identity(); return; }
    int mid = (l + r) >> 1;
    build(node * 2, l, mid, values);
    build(node * 2 + 1, mid + 1, r, values);
    tree[node] = combine(tree[node * 2], tree[node * 2 + 1]);
  }
  long long query(int node, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return identity();
    if (ql <= l && r <= qr) return tree[node];
    push(node, l, r);
    int mid = (l + r) >> 1;
    return combine(query(node * 2, l, mid, ql, qr), query(node * 2 + 1, mid + 1, r, ql, qr));
  }
  void pointUpdate(int node, int l, int r, int index, long long value) {
    if (l == r) { tree[node] = value; return; }
    push(node, l, r);
    int mid = (l + r) >> 1;
    if (index <= mid) pointUpdate(node * 2, l, mid, index, value);
    else pointUpdate(node * 2 + 1, mid + 1, r, index, value);
    tree[node] = combine(tree[node * 2], tree[node * 2 + 1]);
  }
  void rangeUpdate(int node, int l, int r, int ql, int qr, long long delta) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(node, l, r, delta); return; }
    push(node, l, r);
    int mid = (l + r) >> 1;
    rangeUpdate(node * 2, l, mid, ql, qr, delta);
    rangeUpdate(node * 2 + 1, mid + 1, r, ql, qr, delta);
    tree[node] = combine(tree[node * 2], tree[node * 2 + 1]);
  }
  void rangeUpdateNaive(int node, int l, int r, int ql, int qr, long long delta) {
    if (qr < l || r < ql) return;
    if (l == r) { tree[node] += delta; return; }
    int mid = (l + r) >> 1;
    rangeUpdateNaive(node * 2, l, mid, ql, qr, delta);
    rangeUpdateNaive(node * 2 + 1, mid + 1, r, ql, qr, delta);
    tree[node] = combine(tree[node * 2], tree[node * 2 + 1]);
  }
public:
  explicit SegmentTree(const std::vector<long long>& values, std::string m = "sum") : n((int)values.size()), mode(m) {
    this->m = 1; while (this->m < n) this->m *= 2;
    tree.assign(2 * this->m, identity()); lazy.assign(2 * this->m, 0);
    build(1, 0, this->m - 1, values);
  }
};`,
  csharp: `using System;
using System.Collections.Generic;
public class SegmentTree {
  private readonly int n, size; private readonly string mode;
  private readonly long[] tree, lazy;
  private long Identity() { return mode == "sum" ? 0 : mode == "min" ? long.MaxValue / 4 : long.MinValue / 4; }
  private long Combine(long a, long b) { return mode == "min" ? Math.Min(a, b) : mode == "max" ? Math.Max(a, b) : a + b; }
  private void Apply(int node, int l, int r, long delta) {
    tree[node] += mode == "sum" ? delta * (r - l + 1) : delta;
    if (l != r) lazy[node] += delta;
  }
  private void Push(int node, int l, int r) {
    if (lazy[node] == 0 || l == r) return;
    int mid = (l + r) >> 1;
    Apply(node * 2, l, mid, lazy[node]);
    Apply(node * 2 + 1, mid + 1, r, lazy[node]);
    lazy[node] = 0;
  }
  private void Build(int node, int l, int r, long[] values) {
    if (l == r) { tree[node] = l < n ? values[l] : Identity(); return; }
    int mid = (l + r) >> 1;
    Build(node * 2, l, mid, values);
    Build(node * 2 + 1, mid + 1, r, values);
    tree[node] = Combine(tree[node * 2], tree[node * 2 + 1]);
  }
  public long Query(int node, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return Identity();
    if (ql <= l && r <= qr) return tree[node];
    Push(node, l, r);
    int mid = (l + r) >> 1;
    return Combine(Query(node * 2, l, mid, ql, qr), Query(node * 2 + 1, mid + 1, r, ql, qr));
  }
  private void PointUpdate(int node, int l, int r, int index, long value) {
    if (l == r) { tree[node] = value; return; }
    Push(node, l, r);
    int mid = (l + r) >> 1;
    if (index <= mid) PointUpdate(node * 2, l, mid, index, value);
    else PointUpdate(node * 2 + 1, mid + 1, r, index, value);
    tree[node] = Combine(tree[node * 2], tree[node * 2 + 1]);
  }
  private void RangeUpdate(int node, int l, int r, int ql, int qr, long delta) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { Apply(node, l, r, delta); return; }
    Push(node, l, r);
    int mid = (l + r) >> 1;
    RangeUpdate(node * 2, l, mid, ql, qr, delta);
    RangeUpdate(node * 2 + 1, mid + 1, r, ql, qr, delta);
    tree[node] = Combine(tree[node * 2], tree[node * 2 + 1]);
  }
  private void RangeUpdateNaive(int node, int l, int r, int ql, int qr, long delta) {
    if (qr < l || r < ql) return;
    if (l == r) { tree[node] += delta; return; }
    int mid = (l + r) >> 1;
    RangeUpdateNaive(node * 2, l, mid, ql, qr, delta);
    RangeUpdateNaive(node * 2 + 1, mid + 1, r, ql, qr, delta);
    tree[node] = Combine(tree[node * 2], tree[node * 2 + 1]);
  }
  public SegmentTree(long[] values, string mode = "sum") {
    n = values.Length; this.mode = mode; size = 1;
    while (size < n) size *= 2;
    tree = new long[2 * size]; lazy = new long[2 * size];
    for (int i = 0; i < tree.Length; i++) tree[i] = Identity();
    Build(1, 0, size - 1, values);
  }
}`,
  java: `import java.util.*;
class SegmentTree {
  private final int n, size;
  private final String mode;
  private final long[] tree, lazy;
  SegmentTree(long[] values, String mode) {
    this.n = values.length; this.mode = mode;
    int s = 1; while (s < n) s *= 2;
    this.size = s;
    tree = new long[2 * size]; lazy = new long[2 * size];
    Arrays.fill(tree, identity());
    build(1, 0, size - 1, values);
  }
  private long identity() { return mode.equals("sum") ? 0 : mode.equals("min") ? Long.MAX_VALUE / 4 : Long.MIN_VALUE / 4; }
  private long merge(long a, long b) { return mode.equals("min") ? Math.min(a, b) : mode.equals("max") ? Math.max(a, b) : a + b; }
  private void apply(int node, int l, int r, long delta) {
    tree[node] += mode.equals("sum") ? delta * (r - l + 1) : delta;
    if (l != r) lazy[node] += delta;
  }
  private void push(int node, int l, int r) {
    if (lazy[node] == 0 || l == r) return;
    int mid = (l + r) >> 1;
    apply(node * 2, l, mid, lazy[node]);
    apply(node * 2 + 1, mid + 1, r, lazy[node]);
    lazy[node] = 0;
  }
  private void build(int node, int l, int r, long[] values) {
    if (l == r) { tree[node] = l < n ? values[l] : identity(); return; }
    int mid = (l + r) >> 1;
    build(node * 2, l, mid, values);
    build(node * 2 + 1, mid + 1, r, values);
    tree[node] = merge(tree[node * 2], tree[node * 2 + 1]);
  }
  long query(int node, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return identity();
    if (ql <= l && r <= qr) return tree[node];
    push(node, l, r);
    int mid = (l + r) >> 1;
    return merge(query(node * 2, l, mid, ql, qr), query(node * 2 + 1, mid + 1, r, ql, qr));
  }
  void pointUpdate(int node, int l, int r, int index, long value) {
    if (l == r) { tree[node] = value; return; }
    push(node, l, r);
    int mid = (l + r) >> 1;
    if (index <= mid) pointUpdate(node * 2, l, mid, index, value);
    else pointUpdate(node * 2 + 1, mid + 1, r, index, value);
    tree[node] = merge(tree[node * 2], tree[node * 2 + 1]);
  }
  void rangeUpdate(int node, int l, int r, int ql, int qr, long delta) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(node, l, r, delta); return; }
    push(node, l, r);
    int mid = (l + r) >> 1;
    rangeUpdate(node * 2, l, mid, ql, qr, delta);
    rangeUpdate(node * 2 + 1, mid + 1, r, ql, qr, delta);
    tree[node] = merge(tree[node * 2], tree[node * 2 + 1]);
  }
  void rangeUpdateNaive(int node, int l, int r, int ql, int qr, long delta) {
    if (qr < l || r < ql) return;
    if (l == r) { tree[node] += delta; return; }
    int mid = (l + r) >> 1;
    rangeUpdateNaive(node * 2, l, mid, ql, qr, delta);
    rangeUpdateNaive(node * 2 + 1, mid + 1, r, ql, qr, delta);
    tree[node] = merge(tree[node * 2], tree[node * 2 + 1]);
  }
}`,
} as const;
