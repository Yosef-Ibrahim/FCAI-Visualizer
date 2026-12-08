export const INTERVAL_TREE_IMPLEMENTATION = {
  js: `// Complete AVL-based interval tree implementation.
class IntervalNode {
  constructor(start, end) {
    this.start = start;
    this.end = end;
    this.maxEnd = end;
    this.height = 0;
    this.left = null;
    this.right = null;
  }
}

class IntervalTree {
  constructor() {
    this.root = null;
  }

  validateInterval(start, end) {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
      throw new TypeError('Expected finite endpoints with start <= end.');
    }
  }

  compare(first, second) {
    if (first.start !== second.start) return first.start < second.start ? -1 : 1;
    if (first.end !== second.end) return first.end < second.end ? -1 : 1;
    return 0;
  }

  height(node) {
    return node ? node.height : -1;
  }

  refresh(node) {
    node.height = Math.max(this.height(node.left), this.height(node.right)) + 1;
    node.maxEnd = Math.max(
      node.end,
      node.left?.maxEnd ?? -Infinity,
      node.right?.maxEnd ?? -Infinity,
    );
    return node;
  }

  balance(node) {
    return this.height(node.left) - this.height(node.right);
  }

  rotateLeft(pivot) {
    const promoted = pivot.right;
    pivot.right = promoted.left;
    promoted.left = this.refresh(pivot);
    return this.refresh(promoted);
  }

  rotateRight(pivot) {
    const promoted = pivot.left;
    pivot.left = promoted.right;
    promoted.right = this.refresh(pivot);
    return this.refresh(promoted);
  }

  rebalance(node) {
    this.refresh(node);
    const factor = this.balance(node);

    if (factor > 1) {
      if (this.balance(node.left) < 0) {
        node.left = this.rotateLeft(node.left);
      }
      return this.rotateRight(node);
    }

    if (factor < -1) {
      if (this.balance(node.right) > 0) {
        node.right = this.rotateRight(node.right);
      }
      return this.rotateLeft(node);
    }

    return node;
  }

  insert(start, end) {
    this.validateInterval(start, end);
    let inserted = false;

    const add = (node) => {
      if (!node) {
        inserted = true;
        return new IntervalNode(start, end);
      }

      const comparison = this.compare({ start, end }, node);
      if (comparison === 0) return node;
      if (comparison < 0) node.left = add(node.left);
      else node.right = add(node.right);

      return this.rebalance(node);
    };

    this.root = add(this.root);
    return inserted;
  }

  remove(start, end) {
    this.validateInterval(start, end);
    let removed = false;

    const removeNode = (node) => {
      if (!node) return null;

      const comparison = this.compare({ start, end }, node);
      if (comparison < 0) node.left = removeNode(node.left);
      else if (comparison > 0) node.right = removeNode(node.right);
      else {
        removed = true;
        if (!node.left) return node.right;
        if (!node.right) return node.left;

        let successor = node.right;
        while (successor.left) successor = successor.left;
        node.start = successor.start;
        node.end = successor.end;
        node.right = removeNodeByKey(node.right, successor.start, successor.end);
      }

      return this.rebalance(node);
    };

    const removeNodeByKey = (node, targetStart, targetEnd) => {
      const comparison = this.compare({ start: targetStart, end: targetEnd }, node);
      if (comparison < 0) node.left = removeNodeByKey(node.left, targetStart, targetEnd);
      else if (comparison > 0) node.right = removeNodeByKey(node.right, targetStart, targetEnd);
      else return node.right;
      return this.rebalance(node);
    };

    this.root = removeNode(this.root);
    return removed;
  }

  searchOverlaps(start, end, returnAll = true) {
    this.validateInterval(start, end);
    const matches = [];

    const visit = (node) => {
      if (!node || node.maxEnd < start) return false;

      if (node.left && node.left.maxEnd >= start && visit(node.left) && !returnAll) {
        return true;
      }

      if (node.start <= end && node.end >= start) {
        matches.push({ start: node.start, end: node.end });
        if (!returnAll) return true;
      }

      return node.start <= end && visit(node.right);
    };

    visit(this.root);
    return returnAll ? matches : matches[0] ?? null;
  }
}`,
  python: `# Complete AVL-based interval tree implementation.
class IntervalNode:
    def __init__(self, start, end):
        self.start = start
        self.end = end
        self.max_end = end
        self.height = 0
        self.left = None
        self.right = None


class IntervalTree:
    def __init__(self):
        self.root = None

    def validate_interval(self, start, end):
        if not isinstance(start, (int, float)) or not isinstance(end, (int, float)):
            raise TypeError("Interval endpoints must be numbers.")
        if start != start or end != end or start in (float("inf"), float("-inf")):
            raise ValueError("Interval endpoints must be finite.")
        if end in (float("inf"), float("-inf")) or start > end:
            raise ValueError("Expected finite endpoints with start <= end.")

    def compare(self, start, end, node):
        if start != node.start:
            return -1 if start < node.start else 1
        if end == node.end:
            return 0
        return -1 if end < node.end else 1

    def height(self, node):
        return node.height if node else -1

    def refresh(self, node):
        node.height = max(self.height(node.left), self.height(node.right)) + 1
        child_maxima = [
            node.end,
            node.left.max_end if node.left else float("-inf"),
            node.right.max_end if node.right else float("-inf"),
        ]
        node.max_end = max(child_maxima)
        return node

    def balance(self, node):
        return self.height(node.left) - self.height(node.right)

    def rotate_left(self, pivot):
        promoted = pivot.right
        pivot.right = promoted.left
        promoted.left = self.refresh(pivot)
        return self.refresh(promoted)

    def rotate_right(self, pivot):
        promoted = pivot.left
        pivot.left = promoted.right
        promoted.right = self.refresh(pivot)
        return self.refresh(promoted)

    def rebalance(self, node):
        self.refresh(node)
        factor = self.balance(node)

        if factor > 1:
            if self.balance(node.left) < 0:
                node.left = self.rotate_left(node.left)
            return self.rotate_right(node)

        if factor < -1:
            if self.balance(node.right) > 0:
                node.right = self.rotate_right(node.right)
            return self.rotate_left(node)

        return node

    def insert(self, start, end):
        self.validate_interval(start, end)
        inserted = False

        def add(node):
            nonlocal inserted
            if node is None:
                inserted = True
                return IntervalNode(start, end)

            comparison = self.compare(start, end, node)
            if comparison == 0:
                return node
            if comparison < 0:
                node.left = add(node.left)
            else:
                node.right = add(node.right)

            return self.rebalance(node)

        self.root = add(self.root)
        return inserted

    def remove(self, start, end):
        self.validate_interval(start, end)
        removed = False

        def remove_key(node, target_start, target_end):
            comparison = self.compare(target_start, target_end, node)
            if comparison < 0:
                node.left = remove_key(node.left, target_start, target_end)
            elif comparison > 0:
                node.right = remove_key(node.right, target_start, target_end)
            else:
                return node.right
            return self.rebalance(node)

        def remove_node(node):
            nonlocal removed
            if node is None:
                return None

            comparison = self.compare(start, end, node)
            if comparison < 0:
                node.left = remove_node(node.left)
            elif comparison > 0:
                node.right = remove_node(node.right)
            else:
                removed = True
                if node.left is None:
                    return node.right
                if node.right is None:
                    return node.left

                successor = node.right
                while successor.left:
                    successor = successor.left
                node.start, node.end = successor.start, successor.end
                node.right = remove_key(node.right, successor.start, successor.end)

            return self.rebalance(node)

        self.root = remove_node(self.root)
        return removed

    def search_overlaps(self, start, end, return_all=True):
        self.validate_interval(start, end)
        matches = []

        def visit(node):
            if node is None or node.max_end < start:
                return False

            if node.left and node.left.max_end >= start:
                if visit(node.left) and not return_all:
                    return True

            if node.start <= end and node.end >= start:
                matches.append((node.start, node.end))
                if not return_all:
                    return True

            return node.start <= end and visit(node.right)

        visit(self.root)
        return matches if return_all else (matches[0] if matches else None)`,
  cpp: `#include <algorithm>
#include <cmath>
#include <stdexcept>
#include <utility>
#include <vector>

struct IntervalNode {
  double start;
  double end;
  double maxEnd;
  int height;
  IntervalNode* left;
  IntervalNode* right;

  IntervalNode(double first, double last)
      : start(first), end(last), maxEnd(last), height(0), left(nullptr), right(nullptr) {}
};

class IntervalTree {
 public:
  IntervalTree() : root_(nullptr) {}
  IntervalTree(const IntervalTree&) = delete;
  IntervalTree& operator=(const IntervalTree&) = delete;

  ~IntervalTree() {
    destroy(root_);
  }

  bool insert(double start, double end) {
    validateInterval(start, end);
    bool inserted = false;
    root_ = insertNode(root_, start, end, inserted);
    return inserted;
  }

  bool remove(double start, double end) {
    validateInterval(start, end);
    bool removed = false;
    root_ = removeNode(root_, start, end, removed);
    return removed;
  }

  std::vector<std::pair<double, double>> searchOverlaps(
      double start, double end, bool returnAll = true) const {
    validateInterval(start, end);
    std::vector<std::pair<double, double>> matches;
    collectOverlaps(root_, start, end, returnAll, matches);
    return matches;
  }

 private:
  IntervalNode* root_;

  void validateInterval(double start, double end) const {
    if (!std::isfinite(start) || !std::isfinite(end) || start > end) {
      throw std::invalid_argument("Expected finite endpoints with start <= end.");
    }
  }

  int height(const IntervalNode* node) const {
    return node ? node->height : -1;
  }

  void refresh(IntervalNode* node) const {
    node->height = std::max(height(node->left), height(node->right)) + 1;
    node->maxEnd = node->end;
    if (node->left) node->maxEnd = std::max(node->maxEnd, node->left->maxEnd);
    if (node->right) node->maxEnd = std::max(node->maxEnd, node->right->maxEnd);
  }

  int balance(const IntervalNode* node) const {
    return height(node->left) - height(node->right);
  }

  IntervalNode* rotateLeft(IntervalNode* pivot) {
    IntervalNode* promoted = pivot->right;
    pivot->right = promoted->left;
    promoted->left = pivot;
    refresh(pivot);
    refresh(promoted);
    return promoted;
  }

  IntervalNode* rotateRight(IntervalNode* pivot) {
    IntervalNode* promoted = pivot->left;
    pivot->left = promoted->right;
    promoted->right = pivot;
    refresh(pivot);
    refresh(promoted);
    return promoted;
  }

  IntervalNode* rebalance(IntervalNode* node) {
    if (!node) return nullptr;
    refresh(node);
    const int factor = balance(node);

    if (factor > 1) {
      if (balance(node->left) < 0) node->left = rotateLeft(node->left);
      return rotateRight(node);
    }
    if (factor < -1) {
      if (balance(node->right) > 0) node->right = rotateRight(node->right);
      return rotateLeft(node);
    }
    return node;
  }

  IntervalNode* insertNode(IntervalNode* node, double start, double end, bool& inserted) {
    if (!node) {
      inserted = true;
      return new IntervalNode(start, end);
    }
    if (start == node->start && end == node->end) return node;
    if (start < node->start || (start == node->start && end < node->end)) {
      node->left = insertNode(node->left, start, end, inserted);
    } else {
      node->right = insertNode(node->right, start, end, inserted);
    }
    return rebalance(node);
  }

  IntervalNode* minimum(IntervalNode* node) const {
    while (node->left) node = node->left;
    return node;
  }

  IntervalNode* removeNode(IntervalNode* node, double start, double end, bool& removed) {
    if (!node) return nullptr;
    if (start < node->start || (start == node->start && end < node->end)) {
      node->left = removeNode(node->left, start, end, removed);
    } else if (start > node->start || (start == node->start && end > node->end)) {
      node->right = removeNode(node->right, start, end, removed);
    } else {
      removed = true;
      if (!node->left || !node->right) {
        IntervalNode* child = node->left ? node->left : node->right;
        delete node;
        return child;
      }
      IntervalNode* successor = minimum(node->right);
      node->start = successor->start;
      node->end = successor->end;
      node->right = removeNode(node->right, successor->start, successor->end, removed);
    }
    return rebalance(node);
  }

  void collectOverlaps(const IntervalNode* node, double start, double end, bool returnAll,
                       std::vector<std::pair<double, double>>& matches) const {
    if (!node || node->maxEnd < start) return;
    if (node->left && node->left->maxEnd >= start) {
      collectOverlaps(node->left, start, end, returnAll, matches);
      if (!returnAll && !matches.empty()) return;
    }
    if (node->start <= end && node->end >= start) {
      matches.emplace_back(node->start, node->end);
      if (!returnAll) return;
    }
    if (node->start <= end) {
      collectOverlaps(node->right, start, end, returnAll, matches);
    }
  }

  void destroy(IntervalNode* node) {
    if (!node) return;
    destroy(node->left);
    destroy(node->right);
    delete node;
  }
};`,
  csharp: `// Complete AVL-based interval tree implementation.
using System;
using System.Collections.Generic;

sealed class IntervalNode
{
    public double Start;
    public double End;
    public double MaxEnd;
    public int Height;
    public IntervalNode Left;
    public IntervalNode Right;

    public IntervalNode(double start, double end)
    {
        Start = start;
        End = end;
        MaxEnd = end;
        Height = 0;
    }
}

sealed class IntervalTree
{
    private IntervalNode root;

    private void ValidateInterval(double start, double end)
    {
        if (double.IsNaN(start) || double.IsInfinity(start)
            || double.IsNaN(end) || double.IsInfinity(end) || start > end)
        {
            throw new ArgumentException("Expected finite endpoints with start <= end.");
        }
    }

    private int NodeHeight(IntervalNode node)
    {
        return node == null ? -1 : node.Height;
    }

    private void Refresh(IntervalNode node)
    {
        node.Height = Math.Max(NodeHeight(node.Left), NodeHeight(node.Right)) + 1;
        node.MaxEnd = node.End;
        if (node.Left != null) node.MaxEnd = Math.Max(node.MaxEnd, node.Left.MaxEnd);
        if (node.Right != null) node.MaxEnd = Math.Max(node.MaxEnd, node.Right.MaxEnd);
    }

    private int Balance(IntervalNode node)
    {
        return NodeHeight(node.Left) - NodeHeight(node.Right);
    }

    private IntervalNode RotateLeft(IntervalNode pivot)
    {
        IntervalNode promoted = pivot.Right;
        pivot.Right = promoted.Left;
        promoted.Left = pivot;
        Refresh(pivot);
        Refresh(promoted);
        return promoted;
    }

    private IntervalNode RotateRight(IntervalNode pivot)
    {
        IntervalNode promoted = pivot.Left;
        pivot.Left = promoted.Right;
        promoted.Right = pivot;
        Refresh(pivot);
        Refresh(promoted);
        return promoted;
    }

    private IntervalNode Rebalance(IntervalNode node)
    {
        if (node == null) return null;
        Refresh(node);
        int factor = Balance(node);

        if (factor > 1)
        {
            if (Balance(node.Left) < 0) node.Left = RotateLeft(node.Left);
            return RotateRight(node);
        }
        if (factor < -1)
        {
            if (Balance(node.Right) > 0) node.Right = RotateRight(node.Right);
            return RotateLeft(node);
        }
        return node;
    }

    private int Compare(double start, double end, IntervalNode node)
    {
        int startOrder = start.CompareTo(node.Start);
        return startOrder != 0 ? startOrder : end.CompareTo(node.End);
    }

    private IntervalNode InsertNode(IntervalNode node, double start, double end, ref bool inserted)
    {
        if (node == null)
        {
            inserted = true;
            return new IntervalNode(start, end);
        }
        int comparison = Compare(start, end, node);
        if (comparison == 0) return node;
        if (comparison < 0) node.Left = InsertNode(node.Left, start, end, ref inserted);
        else node.Right = InsertNode(node.Right, start, end, ref inserted);
        return Rebalance(node);
    }

    public bool Insert(double start, double end)
    {
        ValidateInterval(start, end);
        bool inserted = false;
        root = InsertNode(root, start, end, ref inserted);
        return inserted;
    }

    private IntervalNode Minimum(IntervalNode node)
    {
        while (node.Left != null) node = node.Left;
        return node;
    }

    private IntervalNode RemoveNode(IntervalNode node, double start, double end, ref bool removed)
    {
        if (node == null) return null;
        int comparison = Compare(start, end, node);
        if (comparison < 0) node.Left = RemoveNode(node.Left, start, end, ref removed);
        else if (comparison > 0) node.Right = RemoveNode(node.Right, start, end, ref removed);
        else
        {
            removed = true;
            if (node.Left == null) return node.Right;
            if (node.Right == null) return node.Left;
            IntervalNode successor = Minimum(node.Right);
            node.Start = successor.Start;
            node.End = successor.End;
            node.Right = RemoveNode(node.Right, successor.Start, successor.End, ref removed);
        }
        return Rebalance(node);
    }

    public bool Remove(double start, double end)
    {
        ValidateInterval(start, end);
        bool removed = false;
        root = RemoveNode(root, start, end, ref removed);
        return removed;
    }

    private void VisitOverlaps(IntervalNode node, double start, double end, bool returnAll,
                               List<(double Start, double End)> matches)
    {
        if (node == null || node.MaxEnd < start) return;
        if (node.Left != null && node.Left.MaxEnd >= start)
        {
            VisitOverlaps(node.Left, start, end, returnAll, matches);
            if (!returnAll && matches.Count > 0) return;
        }
        if (node.Start <= end && node.End >= start)
        {
            matches.Add((node.Start, node.End));
            if (!returnAll) return;
        }
        if (node.Start <= end) VisitOverlaps(node.Right, start, end, returnAll, matches);
    }

    public List<(double Start, double End)> SearchOverlaps(double start, double end, bool returnAll = true)
    {
        ValidateInterval(start, end);
        var matches = new List<(double Start, double End)>();
        VisitOverlaps(root, start, end, returnAll, matches);
        return matches;
    }
}`,
  java: `// Complete AVL-based interval tree implementation.
import java.util.ArrayList;
import java.util.List;

class IntervalNode {
    double start;
    double end;
    double maxEnd;
    int height;
    IntervalNode left;
    IntervalNode right;

    IntervalNode(double start, double end) {
        this.start = start;
        this.end = end;
        this.maxEnd = end;
        this.height = 0;
    }
}

class IntervalTree {
    private IntervalNode root;

    private void validateInterval(double start, double end) {
        if (!Double.isFinite(start) || !Double.isFinite(end) || start > end) {
            throw new IllegalArgumentException("Expected finite endpoints with start <= end.");
        }
    }

    private int height(IntervalNode node) {
        return node == null ? -1 : node.height;
    }

    private void refresh(IntervalNode node) {
        node.height = Math.max(height(node.left), height(node.right)) + 1;
        node.maxEnd = node.end;
        if (node.left != null) node.maxEnd = Math.max(node.maxEnd, node.left.maxEnd);
        if (node.right != null) node.maxEnd = Math.max(node.maxEnd, node.right.maxEnd);
    }

    private int balance(IntervalNode node) {
        return height(node.left) - height(node.right);
    }

    private IntervalNode rotateLeft(IntervalNode pivot) {
        IntervalNode promoted = pivot.right;
        pivot.right = promoted.left;
        promoted.left = pivot;
        refresh(pivot);
        refresh(promoted);
        return promoted;
    }

    private IntervalNode rotateRight(IntervalNode pivot) {
        IntervalNode promoted = pivot.left;
        pivot.left = promoted.right;
        promoted.right = pivot;
        refresh(pivot);
        refresh(promoted);
        return promoted;
    }

    private IntervalNode rebalance(IntervalNode node) {
        if (node == null) return null;
        refresh(node);
        int factor = balance(node);

        if (factor > 1) {
            if (balance(node.left) < 0) node.left = rotateLeft(node.left);
            return rotateRight(node);
        }
        if (factor < -1) {
            if (balance(node.right) > 0) node.right = rotateRight(node.right);
            return rotateLeft(node);
        }
        return node;
    }

    private int compare(double start, double end, IntervalNode node) {
        if (start < node.start) return -1;
        if (start > node.start) return 1;
        if (end < node.end) return -1;
        if (end > node.end) return 1;
        return 0;
    }

    private IntervalNode insertNode(IntervalNode node, double start, double end, boolean[] inserted) {
        if (node == null) {
            inserted[0] = true;
            return new IntervalNode(start, end);
        }
        int comparison = compare(start, end, node);
        if (comparison == 0) return node;
        if (comparison < 0) node.left = insertNode(node.left, start, end, inserted);
        else node.right = insertNode(node.right, start, end, inserted);
        return rebalance(node);
    }

    public boolean insert(double start, double end) {
        validateInterval(start, end);
        boolean[] inserted = { false };
        root = insertNode(root, start, end, inserted);
        return inserted[0];
    }

    private IntervalNode minimum(IntervalNode node) {
        while (node.left != null) node = node.left;
        return node;
    }

    private IntervalNode removeNode(IntervalNode node, double start, double end, boolean[] removed) {
        if (node == null) return null;
        int comparison = compare(start, end, node);
        if (comparison < 0) node.left = removeNode(node.left, start, end, removed);
        else if (comparison > 0) node.right = removeNode(node.right, start, end, removed);
        else {
            removed[0] = true;
            if (node.left == null) return node.right;
            if (node.right == null) return node.left;
            IntervalNode successor = minimum(node.right);
            node.start = successor.start;
            node.end = successor.end;
            node.right = removeNode(node.right, successor.start, successor.end, removed);
        }
        return rebalance(node);
    }

    public boolean remove(double start, double end) {
        validateInterval(start, end);
        boolean[] removed = { false };
        root = removeNode(root, start, end, removed);
        return removed[0];
    }

    private boolean visitOverlaps(IntervalNode node, double start, double end, boolean returnAll,
                                  List<double[]> matches) {
        if (node == null || node.maxEnd < start) return false;
        if (node.left != null && node.left.maxEnd >= start
                && visitOverlaps(node.left, start, end, returnAll, matches) && !returnAll) {
            return true;
        }
        if (node.start <= end && node.end >= start) {
            matches.add(new double[] { node.start, node.end });
            if (!returnAll) return true;
        }
        return node.start <= end && visitOverlaps(node.right, start, end, returnAll, matches);
    }

    public List<double[]> searchOverlaps(double start, double end, boolean returnAll) {
        validateInterval(start, end);
        List<double[]> matches = new ArrayList<>();
        visitOverlaps(root, start, end, returnAll, matches);
        return matches;
    }
}`,
};
