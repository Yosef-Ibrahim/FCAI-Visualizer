// Complete standalone implementations for the four newer advanced structures
// (range tree, kd tree, disjoint sets, bloom filter) in every workbench
// language. The helper extractor in `advancedStructureCode.ts` pulls named
// functions out of these sources, so method names stay identical everywhere.

export const RANGE_TREE_IMPLEMENTATION = {
  js: `// Static 2d range tree: balanced x tree with y-sorted lists at every node.
class RangeNode {
  constructor(xLo, xHi, key = null, point = null) {
    this.xLo = xLo;
    this.xHi = xHi;
    this.key = key;
    this.point = point;
    this.left = null;
    this.right = null;
    this.yList = point ? [point] : [];
  }
}

class RangeTree {
  constructor(points) {
    this.sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    this.root = this.build(0, this.sorted.length);
  }

  build(lo, hi) {
    if (hi - lo === 1) {
      const point = this.sorted[lo];
      return new RangeNode(point[0], point[0], null, point);
    }
    const mid = (lo + hi) >> 1;
    const node = new RangeNode(0, 0, this.sorted[mid][0]);
    node.left = this.build(lo, mid);
    node.right = this.build(mid, hi);
    node.xLo = node.left.xLo;
    node.xHi = node.right.xHi;
    node.yList = this.mergeByY(node.left.yList, node.right.yList);
    return node;
  }

  mergeByY(left, right) {
    const out = [];
    let i = 0;
    let j = 0;
    while (i < left.length && j < right.length) {
      if (left[i][1] < right[j][1] || (left[i][1] === right[j][1] && left[i][0] <= right[j][0])) out.push(left[i++]);
      else out.push(right[j++]);
    }
    return out.concat(left.slice(i), right.slice(j));
  }

  query(rect) {
    const canonical = [];
    const visit = (node) => {
      if (!node) return;
      if (node.xHi < rect[0] || node.xLo > rect[1]) return;
      if (node.xLo >= rect[0] && node.xHi <= rect[1]) {
        canonical.push(node);
        return;
      }
      visit(node.left);
      visit(node.right);
    };
    visit(this.root);
    const result = [];
    for (const node of canonical) result.push(...this.queryY(node, rect));
    return result.sort((a, b) => a[0] - b[0]);
  }

  queryY(node, rect) {
    const list = node.yList;
    let lo = 0;
    let hi = list.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (list[mid][1] < rect[2]) lo = mid + 1;
      else hi = mid;
    }
    const start = lo;
    hi = list.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (list[mid][1] <= rect[3]) lo = mid + 1;
      else hi = mid;
    }
    return list.slice(start, lo);
  }
}`,
  python: `# Static 2d range tree: balanced x tree with y-sorted lists at every node.
class RangeNode:
    def __init__(self, x_lo, x_hi, key=None, point=None):
        self.x_lo, self.x_hi, self.key, self.point = x_lo, x_hi, key, point
        self.left, self.right = None, None
        self.y_list = [point] if point else []

class RangeTree:
    def __init__(self, points):
        self.sorted = sorted(points, key=lambda p: (p[0], p[1]))
        self.root = self.build(0, len(self.sorted))

    def build(self, lo, hi):
        if hi - lo == 1:
            point = self.sorted[lo]
            return RangeNode(point[0], point[0], None, point)
        mid = (lo + hi) // 2
        node = RangeNode(0, 0, self.sorted[mid][0])
        node.left = self.build(lo, mid)
        node.right = self.build(mid, hi)
        node.x_lo = node.left.x_lo
        node.x_hi = node.right.x_hi
        node.y_list = self.mergeByY(node.left.y_list, node.right.y_list)
        return node

    def mergeByY(self, left, right):
        out, i, j = [], 0, 0
        while i < len(left) and j < len(right):
            if (left[i][1], left[i][0]) <= (right[j][1], right[j][0]):
                out.append(left[i]); i += 1
            else:
                out.append(right[j]); j += 1
        return out + left[i:] + right[j:]

    def query(self, rect):
        canonical = []
        def visit(node):
            if node is None or node.x_hi < rect[0] or node.x_lo > rect[1]:
                return
            if node.x_lo >= rect[0] and node.x_hi <= rect[1]:
                canonical.append(node)
                return
            visit(node.left)
            visit(node.right)
        visit(self.root)
        result = []
        for node in canonical:
            result.extend(self.queryY(node, rect))
        return sorted(result)

    def queryY(self, node, rect):
        values = node.y_list
        lo, hi = 0, len(values)
        while lo < hi:
            mid = (lo + hi) // 2
            if values[mid][1] < rect[2]:
                lo = mid + 1
            else:
                hi = mid
        start = lo
        hi = len(values)
        while lo < hi:
            mid = (lo + hi) // 2
            if values[mid][1] <= rect[3]:
                lo = mid + 1
            else:
                hi = mid
        return values[start:lo]`,
  cpp: `#include <algorithm>
#include <utility>
#include <vector>

// Static 2d range tree: balanced x tree with y-sorted lists at every node.
struct RangeNode {
  int xLo, xHi;
  int key;
  bool hasKey;
  std::pair<int, int> point;
  RangeNode *left = nullptr, *right = nullptr;
  std::vector<std::pair<int, int>> yList;
};

class RangeTree {
public:
  std::vector<std::pair<int, int>> sorted;
  RangeNode* root = nullptr;

  explicit RangeTree(std::vector<std::pair<int, int>> points) {
    sorted = points;
    std::sort(sorted.begin(), sorted.end());
    root = build(0, (int)sorted.size());
  }

  RangeNode* build(int lo, int hi) {
    if (hi - lo == 1) {
      RangeNode* leaf = new RangeNode{ sorted[lo].first, sorted[lo].first, 0, false, sorted[lo] };
      leaf->yList.push_back(sorted[lo]);
      return leaf;
    }
    int mid = (lo + hi) / 2;
    RangeNode* node = new RangeNode{ 0, 0, sorted[mid].first, true, { 0, 0 } };
    node->left = build(lo, mid);
    node->right = build(mid, hi);
    node->xLo = node->left->xLo;
    node->xHi = node->right->xHi;
    node->yList = mergeByY(node->left->yList, node->right->yList);
    return node;
  }

  std::vector<std::pair<int, int>> mergeByY(const std::vector<std::pair<int, int>>& left,
                                            const std::vector<std::pair<int, int>>& right) {
    std::vector<std::pair<int, int>> out;
    size_t i = 0, j = 0;
    while (i < left.size() && j < right.size()) {
      if (std::make_pair(left[i].second, left[i].first) <= std::make_pair(right[j].second, right[j].first))
        out.push_back(left[i++]);
      else
        out.push_back(right[j++]);
    }
    out.insert(out.end(), left.begin() + i, left.end());
    out.insert(out.end(), right.begin() + j, right.end());
    return out;
  }

  void visit(RangeNode* node, const std::vector<int>& rect, std::vector<RangeNode*>& canonical) {
    if (!node || node->xHi < rect[0] || node->xLo > rect[1]) return;
    if (node->xLo >= rect[0] && node->xHi <= rect[1]) {
      canonical.push_back(node);
      return;
    }
    visit(node->left, rect, canonical);
    visit(node->right, rect, canonical);
  }

  std::vector<std::pair<int, int>> query(const std::vector<int>& rect) {
    std::vector<RangeNode*> canonical;
    visit(root, rect, canonical);
    std::vector<std::pair<int, int>> result;
    for (RangeNode* node : canonical) {
      std::vector<std::pair<int, int>> part = queryY(node, rect);
      result.insert(result.end(), part.begin(), part.end());
    }
    std::sort(result.begin(), result.end());
    return result;
  }

  std::vector<std::pair<int, int>> queryY(RangeNode* node, const std::vector<int>& rect) {
    const auto& list = node->yList;
    size_t lo = 0, hi = list.size();
    while (lo < hi) {
      size_t mid = (lo + hi) / 2;
      if (list[mid].second < rect[2]) lo = mid + 1;
      else hi = mid;
    }
    size_t start = lo;
    hi = list.size();
    while (lo < hi) {
      size_t mid = (lo + hi) / 2;
      if (list[mid].second <= rect[3]) lo = mid + 1;
      else hi = mid;
    }
    return std::vector<std::pair<int, int>>(list.begin() + start, list.begin() + lo);
  }
};`,
  csharp: `using System;
using System.Collections.Generic;
using System.Linq;

// Static 2d range tree: balanced x tree with y-sorted lists at every node.
public class RangeNode {
  public int XLo, XHi, Key;
  public bool HasKey;
  public (int X, int Y) Point;
  public RangeNode Left, Right;
  public List<(int X, int Y)> YList = new List<(int X, int Y)>();
}

public class RangeTree {
  private readonly List<(int X, int Y)> sorted;
  public RangeNode Root;

  public RangeTree(IEnumerable<(int X, int Y)> points) {
    sorted = points.OrderBy(p => p.X).ThenBy(p => p.Y).ToList();
    Root = Build(0, sorted.Count);
  }

  public RangeNode Build(int lo, int hi) {
    if (hi - lo == 1) {
      var leaf = new RangeNode { XLo = sorted[lo].X, XHi = sorted[lo].X, Point = sorted[lo] };
      leaf.YList.Add(sorted[lo]);
      return leaf;
    }
    int mid = (lo + hi) / 2;
    var node = new RangeNode { Key = sorted[mid].X, HasKey = true };
    node.Left = Build(lo, mid);
    node.Right = Build(mid, hi);
    node.XLo = node.Left.XLo;
    node.XHi = node.Right.XHi;
    node.YList = MergeByY(node.Left.YList, node.Right.YList);
    return node;
  }

  public List<(int X, int Y)> MergeByY(List<(int X, int Y)> left, List<(int X, int Y)> right) {
    var output = new List<(int X, int Y)>();
    int i = 0, j = 0;
    while (i < left.Count && j < right.Count) {
      if (left[i].Y < right[j].Y || (left[i].Y == right[j].Y && left[i].X <= right[j].X)) output.Add(left[i++]);
      else output.Add(right[j++]);
    }
    output.AddRange(left.Skip(i));
    output.AddRange(right.Skip(j));
    return output;
  }

  private void Visit(RangeNode node, int[] rect, List<RangeNode> canonical) {
    if (node == null || node.XHi < rect[0] || node.XLo > rect[1]) return;
    if (node.XLo >= rect[0] && node.XHi <= rect[1]) { canonical.Add(node); return; }
    Visit(node.Left, rect, canonical);
    Visit(node.Right, rect, canonical);
  }

  public List<(int X, int Y)> Query(int[] rect) {
    var canonical = new List<RangeNode>();
    Visit(Root, rect, canonical);
    var result = new List<(int X, int Y)>();
    foreach (var node in canonical) result.AddRange(QueryY(node, rect));
    return result.OrderBy(p => p.X).ThenBy(p => p.Y).ToList();
  }

  public List<(int X, int Y)> QueryY(RangeNode node, int[] rect) {
    var list = node.YList;
    int lo = 0, hi = list.Count;
    while (lo < hi) {
      int mid = (lo + hi) / 2;
      if (list[mid].Y < rect[2]) lo = mid + 1; else hi = mid;
    }
    int start = lo;
    hi = list.Count;
    while (lo < hi) {
      int mid = (lo + hi) / 2;
      if (list[mid].Y <= rect[3]) lo = mid + 1; else hi = mid;
    }
    return list.GetRange(start, lo - start);
  }
}`,
  java: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

// Static 2d range tree: balanced x tree with y-sorted lists at every node.
class RangeNode {
  int xLo, xHi, key;
  boolean hasKey;
  int[] point;
  RangeNode left, right;
  List<int[]> yList = new ArrayList<>();
}

public class RangeTree {
  private final List<int[]> sorted = new ArrayList<>();
  RangeNode root;

  public RangeTree(List<int[]> points) {
    sorted.addAll(points);
    sorted.sort(Comparator.comparingInt((int[] p) -> p[0]).thenComparingInt(p -> p[1]));
    root = build(0, sorted.size());
  }

  RangeNode build(int lo, int hi) {
    if (hi - lo == 1) {
      int[] point = sorted.get(lo);
      RangeNode leaf = new RangeNode();
      leaf.xLo = point[0]; leaf.xHi = point[0]; leaf.point = point;
      leaf.yList.add(point);
      return leaf;
    }
    int mid = (lo + hi) / 2;
    RangeNode node = new RangeNode();
    node.key = sorted.get(mid)[0]; node.hasKey = true;
    node.left = build(lo, mid);
    node.right = build(mid, hi);
    node.xLo = node.left.xLo;
    node.xHi = node.right.xHi;
    node.yList = mergeByY(node.left.yList, node.right.yList);
    return node;
  }

  List<int[]> mergeByY(List<int[]> left, List<int[]> right) {
    List<int[]> out = new ArrayList<>();
    int i = 0, j = 0;
    while (i < left.size() && j < right.size()) {
      int[] a = left.get(i), b = right.get(j);
      if (a[1] < b[1] || (a[1] == b[1] && a[0] <= b[0])) out.add(left.get(i++));
      else out.add(right.get(j++));
    }
    out.addAll(left.subList(i, left.size()));
    out.addAll(right.subList(j, right.size()));
    return out;
  }

  private void visit(RangeNode node, int[] rect, List<RangeNode> canonical) {
    if (node == null || node.xHi < rect[0] || node.xLo > rect[1]) return;
    if (node.xLo >= rect[0] && node.xHi <= rect[1]) { canonical.add(node); return; }
    visit(node.left, rect, canonical);
    visit(node.right, rect, canonical);
  }

  List<int[]> query(int[] rect) {
    List<RangeNode> canonical = new ArrayList<>();
    visit(root, rect, canonical);
    List<int[]> result = new ArrayList<>();
    for (RangeNode node : canonical) result.addAll(queryY(node, rect));
    result.sort(Comparator.comparingInt((int[] p) -> p[0]).thenComparingInt(p -> p[1]));
    return result;
  }

  List<int[]> queryY(RangeNode node, int[] rect) {
    List<int[]> list = node.yList;
    int lo = 0, hi = list.size();
    while (lo < hi) {
      int mid = (lo + hi) / 2;
      if (list.get(mid)[1] < rect[2]) lo = mid + 1; else hi = mid;
    }
    int start = lo;
    hi = list.size();
    while (lo < hi) {
      int mid = (lo + hi) / 2;
      if (list.get(mid)[1] <= rect[3]) lo = mid + 1; else hi = mid;
    }
    return new ArrayList<>(list.subList(start, lo));
  }
}`,
};

export const KD_TREE_IMPLEMENTATION = {
  js: `// Static 2d kd tree: axis-aligned separators alternate x and y; points sit in leaves.
class KdNode {
  constructor(axis = null, split = null, point = null) {
    this.axis = axis;
    this.split = split;
    this.point = point;
    this.left = null;
    this.right = null;
  }
}

class KdTree {
  constructor(points) {
    this.root = this.build(points, 'x');
  }

  build(points, axis) {
    if (points.length === 1) return new KdNode(null, null, points[0]);
    const sorted = [...points].sort((a, b) => (axis === 'x' ? a[0] - b[0] || a[1] - b[1] : a[1] - b[1] || a[0] - b[0]));
    const mid = sorted.length >> 1;
    const left = sorted.slice(0, mid);
    const right = sorted.slice(mid);
    const coord = axis === 'x' ? 0 : 1;
    const leftMax = Math.max(...left.map((p) => p[coord]));
    const rightMin = Math.min(...right.map((p) => p[coord]));
    const node = new KdNode(axis, (leftMax + rightMin) / 2);
    const next = axis === 'x' ? 'y' : 'x';
    node.left = this.build(left, next);
    node.right = this.build(right, next);
    return node;
  }

  query(rect) {
    const out = [];
    const visit = (node) => {
      if (!node) return;
      if (node.point) {
        if (node.point[0] >= rect[0] && node.point[0] <= rect[1] && node.point[1] >= rect[2] && node.point[1] <= rect[3]) out.push(node.point);
        return;
      }
      const low = node.axis === 'x' ? rect[0] : rect[2];
      const high = node.axis === 'x' ? rect[1] : rect[3];
      if (high < node.split) visit(node.left);
      else if (low > node.split) visit(node.right);
      else {
        visit(node.left);
        visit(node.right);
      }
    };
    visit(this.root);
    return out.sort((a, b) => a[0] - b[0]);
  }
}`,
  python: `# Static 2d kd tree: axis-aligned separators alternate x and y; points sit in leaves.
class KdNode:
    def __init__(self, axis=None, split=None, point=None):
        self.axis, self.split, self.point = axis, split, point
        self.left, self.right = None, None

class KdTree:
    def __init__(self, points):
        self.root = self.build(points, 'x')

    def build(self, points, axis):
        if len(points) == 1:
            return KdNode(None, None, points[0])
        index = 0 if axis == 'x' else 1
        ordered = sorted(points, key=lambda p: (p[index], p[1 - index]))
        mid = len(ordered) // 2
        left, right = ordered[:mid], ordered[mid:]
        left_max = max(p[index] for p in left)
        right_min = min(p[index] for p in right)
        node = KdNode(axis, (left_max + right_min) / 2)
        nxt = 'y' if axis == 'x' else 'x'
        node.left = self.build(left, nxt)
        node.right = self.build(right, nxt)
        return node

    def query(self, rect):
        out = []
        def visit(node):
            if node is None:
                return
            if node.point is not None:
                x, y = node.point
                if rect[0] <= x <= rect[1] and rect[2] <= y <= rect[3]:
                    out.append(node.point)
                return
            low = rect[0] if node.axis == 'x' else rect[2]
            high = rect[1] if node.axis == 'x' else rect[3]
            if high < node.split:
                visit(node.left)
            elif low > node.split:
                visit(node.right)
            else:
                visit(node.left)
                visit(node.right)
        visit(self.root)
        return sorted(out)`,
  cpp: `#include <algorithm>
#include <utility>
#include <vector>

// Static 2d kd tree: axis-aligned separators alternate x and y; points sit in leaves.
struct KdNode {
  char axis;               // 'x', 'y' or 0 for a leaf
  double split;
  std::pair<int, int> point;
  bool isLeaf;
  KdNode *left = nullptr, *right = nullptr;
};

class KdTree {
public:
  KdNode* root = nullptr;

  explicit KdTree(const std::vector<std::pair<int, int>>& points) {
    root = build(points, 'x');
  }

  KdNode* build(std::vector<std::pair<int, int>> points, char axis) {
    if (points.size() == 1) {
      KdNode* leaf = new KdNode{ 0, 0, points[0], true };
      return leaf;
    }
    size_t index = axis == 'x' ? 0 : 1;
    std::sort(points.begin(), points.end(), [index](const std::pair<int, int>& a, const std::pair<int, int>& b) {
      return index == 0 ? a < b : (a.second != b.second ? a.second < b.second : a.first < b.first);
    });
    size_t mid = points.size() / 2;
    std::vector<std::pair<int, int>> left(points.begin(), points.begin() + mid);
    std::vector<std::pair<int, int>> right(points.begin() + mid, points.end());
    auto coord = [index](const std::pair<int, int>& p) { return index == 0 ? p.first : p.second; };
    double leftMax = coord(left[0]), rightMin = coord(right[0]);
    for (const auto& p : left) leftMax = std::max(leftMax, (double)coord(p));
    for (const auto& p : right) rightMin = std::min(rightMin, (double)coord(p));
    KdNode* node = new KdNode{ axis, (leftMax + rightMin) / 2.0, { 0, 0 }, false };
    char next = axis == 'x' ? 'y' : 'x';
    node->left = build(left, next);
    node->right = build(right, next);
    return node;
  }

  void visit(KdNode* node, const std::vector<int>& rect, std::vector<std::pair<int, int>>& out) {
    if (!node) return;
    if (node->isLeaf) {
      const auto& p = node->point;
      if (p.first >= rect[0] && p.first <= rect[1] && p.second >= rect[2] && p.second <= rect[3]) out.push_back(p);
      return;
    }
    double low = node->axis == 'x' ? rect[0] : rect[2];
    double high = node->axis == 'x' ? rect[1] : rect[3];
    if (high < node->split) visit(node->left, rect, out);
    else if (low > node->split) visit(node->right, rect, out);
    else {
      visit(node->left, rect, out);
      visit(node->right, rect, out);
    }
  }

  std::vector<std::pair<int, int>> query(const std::vector<int>& rect) {
    std::vector<std::pair<int, int>> out;
    visit(root, rect, out);
    std::sort(out.begin(), out.end());
    return out;
  }
};`,
  csharp: `using System;
using System.Collections.Generic;
using System.Linq;

// Static 2d kd tree: axis-aligned separators alternate x and y; points sit in leaves.
public class KdNode {
  public char Axis;
  public double Split;
  public (int X, int Y) Point;
  public bool IsLeaf;
  public KdNode Left, Right;
}

public class KdTree {
  public KdNode Root;

  public KdTree(IEnumerable<(int X, int Y)> points) {
    Root = Build(points.ToList(), 'x');
  }

  public KdNode Build(List<(int X, int Y)> points, char axis) {
    if (points.Count == 1) return new KdNode { IsLeaf = true, Point = points[0] };
    var ordered = axis == 'x'
      ? points.OrderBy(p => p.X).ThenBy(p => p.Y).ToList()
      : points.OrderBy(p => p.Y).ThenBy(p => p.X).ToList();
    int mid = ordered.Count / 2;
    var left = ordered.GetRange(0, mid);
    var right = ordered.GetRange(mid, ordered.Count - mid);
    Func<(int X, int Y), int> coord = axis == 'x' ? (p => p.X) : (p => p.Y);
    double leftMax = left.Max(coord);
    double rightMin = right.Min(coord);
    char next = axis == 'x' ? 'y' : 'x';
    var node = new KdNode { Axis = axis, Split = (leftMax + rightMin) / 2 };
    node.Left = Build(left, next);
    node.Right = Build(right, next);
    return node;
  }

  private void Visit(KdNode node, double[] rect, List<(int X, int Y)> output) {
    if (node == null) return;
    if (node.IsLeaf) {
      var p = node.Point;
      if (p.X >= rect[0] && p.X <= rect[1] && p.Y >= rect[2] && p.Y <= rect[3]) output.Add(p);
      return;
    }
    double low = node.Axis == 'x' ? rect[0] : rect[2];
    double high = node.Axis == 'x' ? rect[1] : rect[3];
    if (high < node.Split) Visit(node.Left, rect, output);
    else if (low > node.Split) Visit(node.Right, rect, output);
    else {
      Visit(node.Left, rect, output);
      Visit(node.Right, rect, output);
    }
  }

  public List<(int X, int Y)> Query(double[] rect) {
    var output = new List<(int X, int Y)>();
    Visit(Root, rect, output);
    return output.OrderBy(p => p.X).ThenBy(p => p.Y).ToList();
  }
}`,
  java: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

// Static 2d kd tree: axis-aligned separators alternate x and y; points sit in leaves.
class KdNode {
  char axis;
  double split;
  int[] point;
  boolean isLeaf;
  KdNode left, right;
}

public class KdTree {
  KdNode root;

  public KdTree(List<int[]> points) {
    root = build(new ArrayList<>(points), 'x');
  }

  KdNode build(List<int[]> points, char axis) {
    if (points.size() == 1) {
      KdNode leaf = new KdNode();
      leaf.isLeaf = true; leaf.point = points.get(0);
      return leaf;
    }
    List<int[]> ordered = new ArrayList<>(points);
    int index = axis == 'x' ? 0 : 1;
    ordered.sort((a, b) -> {
      int first = Integer.compare(a[index], b[index]);
      return first != 0 ? first : Integer.compare(a[1 - index], b[1 - index]);
    });
    int mid = ordered.size() / 2;
    List<int[]> left = new ArrayList<>(ordered.subList(0, mid));
    List<int[]> right = new ArrayList<>(ordered.subList(mid, ordered.size()));
    int leftMax = left.get(0)[index], rightMin = right.get(0)[index];
    for (int[] p : left) leftMax = Math.max(leftMax, p[index]);
    for (int[] p : right) rightMin = Math.min(rightMin, p[index]);
    KdNode node = new KdNode();
    node.axis = axis; node.split = (leftMax + rightMin) / 2.0;
    char next = axis == 'x' ? 'y' : 'x';
    node.left = build(left, next);
    node.right = build(right, next);
    return node;
  }

  private void visit(KdNode node, double[] rect, List<int[]> out) {
    if (node == null) return;
    if (node.isLeaf) {
      int[] p = node.point;
      if (p[0] >= rect[0] && p[0] <= rect[1] && p[1] >= rect[2] && p[1] <= rect[3]) out.add(p);
      return;
    }
    double low = node.axis == 'x' ? rect[0] : rect[2];
    double high = node.axis == 'x' ? rect[1] : rect[3];
    if (high < node.split) visit(node.left, rect, out);
    else if (low > node.split) visit(node.right, rect, out);
    else { visit(node.left, rect, out); visit(node.right, rect, out); }
  }

  List<int[]> query(double[] rect) {
    List<int[]> out = new ArrayList<>();
    visit(root, rect, out);
    out.sort(Comparator.comparingInt((int[] p) -> p[0]).thenComparingInt(p -> p[1]));
    return out;
  }
}`,
};

export const DISJOINT_SETS_IMPLEMENTATION = {
  js: `// Disjoint sets (union-find) with the weight rule.
class DisjointSets {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = Array.from({ length: n }, () => 1);
  }

  find(a) {
    while (this.parent[a] !== a) a = this.parent[a];
    return a;
  }

  union(a, b) {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;
    if (this.size[ra] < this.size[rb]) {
      const tmp = ra;
      ra = rb;
      rb = tmp;
    }
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    return true;
  }

  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}`,
  python: `# Disjoint sets (union-find) with the weight rule.
class DisjointSets:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, a):
        while self.parent[a] != a:
            a = self.parent[a]
        return a

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        return True

    def connected(self, a, b):
        return self.find(a) == self.find(b)`,
  cpp: `#include <numeric>
#include <vector>

// Disjoint sets (union-find) with the weight rule.
class DisjointSets {
public:
  std::vector<int> parent, size;

  explicit DisjointSets(int n) : parent(n), size(n, 1) {
    std::iota(parent.begin(), parent.end(), 0);
  }

  int find(int a) {
    while (parent[a] != a) a = parent[a];
    return a;
  }

  bool unionSets(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return false;
    if (size[ra] < size[rb]) std::swap(ra, rb);
    parent[rb] = ra;
    size[ra] += size[rb];
    return true;
  }

  bool connected(int a, int b) {
    return find(a) == find(b);
  }
};`,
  csharp: `using System;

// Disjoint sets (union-find) with the weight rule.
public class DisjointSets {
  public int[] Parent;
  public int[] Size;

  public DisjointSets(int n) {
    Parent = new int[n];
    Size = new int[n];
    for (int i = 0; i < n; i++) { Parent[i] = i; Size[i] = 1; }
  }

  public int Find(int a) {
    while (Parent[a] != a) a = Parent[a];
    return a;
  }

  public bool Union(int a, int b) {
    int ra = Find(a), rb = Find(b);
    if (ra == rb) return false;
    if (Size[ra] < Size[rb]) { int tmp = ra; ra = rb; rb = tmp; }
    Parent[rb] = ra;
    Size[ra] += Size[rb];
    return true;
  }

  public bool Connected(int a, int b) {
    return Find(a) == Find(b);
  }
}`,
  java: `// Disjoint sets (union-find) with the weight rule.
public class DisjointSets {
  int[] parent;
  int[] size;

  DisjointSets(int n) {
    parent = new int[n];
    size = new int[n];
    for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
  }

  int find(int a) {
    while (parent[a] != a) a = parent[a];
    return a;
  }

  boolean union(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return false;
    if (size[ra] < size[rb]) { int tmp = ra; ra = rb; rb = tmp; }
    parent[rb] = ra;
    size[ra] += size[rb];
    return true;
  }

  boolean connected(int a, int b) {
    return find(a) == find(b);
  }
}`,
};

export const BLOOM_FILTER_IMPLEMENTATION = {
  js: `// Bloom filter with m bits and k seeded FNV-1a hash functions.
class BloomFilter {
  constructor(m = 16, k = 3) {
    this.m = m;
    this.k = k;
    this.bits = Array(m).fill(0);
  }

  hash(item, seed) {
    let h = (2166136261 ^ Math.imul(seed + 1, 2654435761)) >>> 0;
    for (let i = 0; i < item.length; i++) {
      h ^= item.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h % this.m;
  }

  insert(item) {
    const positions = [];
    for (let seed = 0; seed < this.k; seed++) {
      const position = this.hash(item, seed);
      this.bits[position] = 1;
      positions.push(position);
    }
    return positions;
  }

  query(item) {
    for (let seed = 0; seed < this.k; seed++) {
      if (this.bits[this.hash(item, seed)] === 0) return false;
    }
    return true;
  }

  falsePositiveRate(n) {
    return Math.pow(1 - Math.exp(-(this.k * n) / this.m), this.k);
  }
}`,
  python: `# Bloom filter with m bits and k seeded FNV-1a hash functions.
class BloomFilter:
    def __init__(self, m=16, k=3):
        self.m, self.k = m, k
        self.bits = [0] * m

    def hash(self, item, seed):
        h = (2166136261 ^ ((seed + 1) * 2654435761 & 0xffffffff)) & 0xffffffff
        for ch in item:
            h ^= ord(ch)
            h = (h * 16777619) & 0xffffffff
        return h % self.m

    def insert(self, item):
        positions = []
        for seed in range(self.k):
            position = self.hash(item, seed)
            self.bits[position] = 1
            positions.append(position)
        return positions

    def query(self, item):
        for seed in range(self.k):
            if self.bits[self.hash(item, seed)] == 0:
                return False
        return True

    def falsePositiveRate(self, n):
        return (1 - 2.718281828459045 ** (-(self.k * n) / self.m)) ** self.k`,
  cpp: `#include <cmath>
#include <cstdint>
#include <string>
#include <vector>

// Bloom filter with m bits and k seeded FNV-1a hash functions.
class BloomFilter {
public:
  int m, k;
  std::vector<int> bits;

  explicit BloomFilter(int m = 16, int k = 3) : m(m), k(k), bits(m, 0) {}

  int hash(const std::string& item, int seed) {
    uint32_t h = 2166136261u ^ (uint32_t)((seed + 1) * 2654435761u);
    for (unsigned char ch : item) {
      h ^= ch;
      h *= 16777619u;
    }
    return (int)(h % (uint32_t)m);
  }

  std::vector<int> insert(const std::string& item) {
    std::vector<int> positions;
    for (int seed = 0; seed < k; seed++) {
      int position = hash(item, seed);
      bits[position] = 1;
      positions.push_back(position);
    }
    return positions;
  }

  bool query(const std::string& item) {
    for (int seed = 0; seed < k; seed++) {
      if (bits[hash(item, seed)] == 0) return false;
    }
    return true;
  }

  double falsePositiveRate(int n) {
    return std::pow(1 - std::exp(-(double)k * n / m), k);
  }
};`,
  csharp: `using System;
using System.Collections.Generic;

// Bloom filter with m bits and k seeded FNV-1a hash functions.
public class BloomFilter {
  public int M;
  public int K;
  public int[] Bits;

  public BloomFilter(int m = 16, int k = 3) {
    M = m; K = k;
    Bits = new int[m];
  }

  public int Hash(string item, int seed) {
    uint h = 2166136261u ^ (uint)((seed + 1) * 2654435761L);
    foreach (char ch in item) {
      h ^= ch;
      h *= 16777619u;
    }
    return (int)(h % (uint)M);
  }

  public List<int> Insert(string item) {
    var positions = new List<int>();
    for (int seed = 0; seed < K; seed++) {
      int position = Hash(item, seed);
      Bits[position] = 1;
      positions.Add(position);
    }
    return positions;
  }

  public bool Query(string item) {
    for (int seed = 0; seed < K; seed++) {
      if (Bits[Hash(item, seed)] == 0) return false;
    }
    return true;
  }

  public double FalsePositiveRate(int n) {
    return Math.Pow(1 - Math.Exp(-(double)K * n / M), K);
  }
}`,
  java: `import java.util.ArrayList;
import java.util.List;

// Bloom filter with m bits and k seeded FNV-1a hash functions.
public class BloomFilter {
  int m;
  int k;
  int[] bits;

  BloomFilter(int m, int k) {
    this.m = m; this.k = k;
    this.bits = new int[m];
  }

  int hash(String item, int seed) {
    int h = 2166136261 ^ ((seed + 1) * 2654435761);
    for (int i = 0; i < item.length(); i++) {
      h ^= item.charAt(i);
      h *= 16777619;
    }
    return Integer.remainderUnsigned(h, m);
  }

  List<Integer> insert(String item) {
    List<Integer> positions = new ArrayList<>();
    for (int seed = 0; seed < k; seed++) {
      int position = hash(item, seed);
      bits[position] = 1;
      positions.add(position);
    }
    return positions;
  }

  boolean query(String item) {
    for (int seed = 0; seed < k; seed++) {
      if (bits[hash(item, seed)] == 0) return false;
    }
    return true;
  }

  double falsePositiveRate(int n) {
    return Math.pow(1 - Math.exp(-(double)k * n / m), k);
  }
}`,
};
