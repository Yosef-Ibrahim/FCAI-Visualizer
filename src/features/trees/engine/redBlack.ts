// Functional Red-Black tree engine (classical bottom-up fixups).
// Working nodes carry parent links while a command runs; every recorded
// snapshot and returned tree is stripped back to plain immutable nodes.
import {
  BLACK,
  RED,
  cloneTree,
  countNodes,
  insertStep,
  snapshotNode,
  validateRedBlackTree,
} from './common';
import { validateValue } from './bst';

export { breadthFirst, inOrder, postOrder, preOrder } from './common';
export { createTree } from './common';
export { binarySearchWithSteps as searchWithSteps } from './common';
export { predecessorWithSteps, successorWithSteps } from './common';

function colorOf(node) {
  return node ? node.color : BLACK;
}

interface RBNodeLike { value: number; left?: RBNodeLike | null; right?: RBNodeLike | null; color?: string; parent?: RBNodeLike | null; [key: string]: unknown }
function roleValues({ current, parent, grandparent, uncle, sibling, nearChild, farChild }: { current?: RBNodeLike | null; parent?: RBNodeLike | null; grandparent?: RBNodeLike | null; uncle?: RBNodeLike | null; sibling?: RBNodeLike | null; nearChild?: RBNodeLike | null; farChild?: RBNodeLike | null }) {
  return Object.fromEntries(
    Object.entries({ current, parent, grandparent, uncle, sibling, nearChild, farChild })
      .map(([role, node]) => [role, node ? node.value : null]),
  );
}

function copy(tree) {
  return cloneTree(tree, true).root;
}

export function fromArray(values) {
  return values.reduce((tree, value) => {
    const result = insert(tree, value);
    return result.inserted ? result.tree : tree;
  }, { root: null });
}

export function validateProperties(tree) {
  return validateRedBlackTree(tree.root);
}

export function insert(tree, value) {
  validateValue(value);
  const target = { root: copy(tree) };
  const steps = [];
  const emit = (fields) => insertStep(steps, fields, target.root);
  const rotateLeft = (x) => {
    const y = x.right;
    x.right = y.left;
    if (y.left) y.left.parent = x;
    y.parent = x.parent;
    if (!x.parent) target.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  };
  const rotateRight = (x) => {
    const y = x.left;
    x.left = y.right;
    if (y.right) y.right.parent = x;
    y.parent = x.parent;
    if (!x.parent) target.root = y;
    else if (x === x.parent.right) x.parent.right = y;
    else x.parent.left = y;
    y.right = x;
    x.parent = y;
  };

  emit({
    kind: 'insert-start',
    operation: `Insert ${value}`,
    explanation: `Start inserting ${value}. Follow the binary-search-tree ordering to find its position.`,
    msgKey: 'trees:steps.rbtInsertStart',
    msgParams: { value },
    involved: [value],
    roles: { current: null },
  });

  let parent = null;
  let current = target.root;
  while (current) {
    parent = current;
    emit({
      kind: 'compare',
      operation: `Compare with ${current.value}`,
      explanation: `${value} is ${value < current.value ? 'less' : 'greater'} than ${current.value}, so continue ${value < current.value ? 'left' : 'right'}.`,
      msgKey: value < current.value ? 'trees:steps.compareLeft' : 'trees:steps.compareRight',
      msgParams: { value, current: current.value },
      involved: [value, current.value],
      roles: { current: current.value },
    });
    if (value === current.value) {
      emit({
        kind: 'duplicate',
        operation: 'Duplicate ignored',
        explanation: `The tree already contains ${value}. Duplicate values are ignored.`,
        msgKey: 'trees:steps.duplicate',
        msgParams: { value },
        involved: [value],
        roles: { current: value },
        property: 'all',
      });
      return { tree, steps, inserted: false };
    }
    current = value < current.value ? current.left : current.right;
  }

  const node = { value, left: null, right: null, color: RED, parent };
  if (!parent) target.root = node;
  else if (value < parent.value) parent.left = node;
  else parent.right = node;

  emit({
    kind: 'insert',
    operation: `Insert ${value} as red`,
    explanation: `Place ${value} in its binary-search-tree position. New nodes start red so they do not add an extra black node to every path.`,
    msgKey: 'trees:steps.rbtInsertedRed',
    msgParams: { value },
    involved: [value, ...(parent ? [parent.value] : [])],
    roles: { current: value, parent: parent ? parent.value : null },
    property: parent ? null : 2,
  });

  // Insert fixup
  let fixCurrent = node;
  while (fixCurrent.parent && fixCurrent.parent.color === RED) {
    const fixParent = fixCurrent.parent;
    const grandparent = fixParent.parent;

    if (fixParent === grandparent.left) {
      const uncle = grandparent.right;
      emit({
        kind: 'recolor',
        operation: 'Red-red violation',
        explanation: `Both ${fixParent.value} and ${fixCurrent.value} are red. A red node cannot have a red child, so the grandparent and uncle must be checked.`,
        msgKey: 'trees:steps.rbtRedRed',
        msgParams: { current: fixCurrent.value, parent: fixParent.value, grandparent: grandparent.value },
        involved: [fixCurrent.value, fixParent.value, grandparent.value, ...(uncle ? [uncle.value] : [])],
        roles: roleValues({ current: fixCurrent, parent: fixParent, grandparent, uncle }),
        property: 4,
      });

      if (colorOf(uncle) === RED) {
        fixParent.color = BLACK;
        uncle.color = BLACK;
        grandparent.color = RED;
        emit({
          kind: 'recolor',
          operation: 'Recolor parent and uncle',
          explanation: `The uncle ${uncle.value} is red. Color ${fixParent.value} and ${uncle.value} black, and color ${grandparent.value} red; the check may continue higher in the tree.`,
          msgKey: 'trees:steps.rbtRecolor',
          msgParams: { parent: fixParent.value, uncle: uncle.value, grandparent: grandparent.value },
          involved: [fixParent.value, uncle.value, grandparent.value],
          roles: roleValues({ current: fixCurrent, parent: fixParent, grandparent, uncle }),
          property: 4,
        });
        fixCurrent = grandparent;
      } else {
        if (fixCurrent === fixParent.right) {
          fixCurrent = fixParent;
          rotateLeft(fixCurrent);
          emit({
            kind: 'rotate-left',
            operation: 'Left rotation (inner case)',
            explanation: `This is a left-right insertion. Rotate left at ${fixCurrent.value} to convert it into the left-left case.`,
            msgKey: 'trees:steps.rbtRotateLeftInner',
            msgParams: { value: fixCurrent.value, parent: fixCurrent.parent.value },
            involved: [fixCurrent.value, fixCurrent.parent.value],
            roles: roleValues({ current: fixCurrent, parent: fixCurrent.parent, grandparent }),
          });
        }

        fixCurrent.parent.color = BLACK;
        fixCurrent.parent.parent.color = RED;
        const pivot = fixCurrent.parent.parent;
        rotateRight(pivot);
        emit({
          kind: 'rotate-right',
          operation: 'Right rotation (outer case)',
          explanation: `Rotate right at ${pivot.value}. This restores balance while preserving the binary-search-tree order.`,
          msgKey: 'trees:steps.rbtRotateRightOuter',
          msgParams: { value: pivot.value, parent: pivot.parent.value },
          involved: [pivot.value, pivot.parent.value],
          roles: roleValues({ current: fixCurrent, parent: fixCurrent.parent, grandparent: pivot }),
        });
      }
    } else {
      const uncle = grandparent.left;
      emit({
        kind: 'recolor',
        operation: 'Red-red violation',
        explanation: `Both ${fixParent.value} and ${fixCurrent.value} are red. Check the mirrored case on the right side of ${grandparent.value}.`,
        msgKey: 'trees:steps.rbtRedRedMirror',
        msgParams: { current: fixCurrent.value, parent: fixParent.value, grandparent: grandparent.value },
        involved: [fixCurrent.value, fixParent.value, grandparent.value, ...(uncle ? [uncle.value] : [])],
        roles: roleValues({ current: fixCurrent, parent: fixParent, grandparent, uncle }),
        property: 4,
      });

      if (colorOf(uncle) === RED) {
        fixParent.color = BLACK;
        uncle.color = BLACK;
        grandparent.color = RED;
        emit({
          kind: 'recolor',
          operation: 'Recolor parent and uncle',
          explanation: `The uncle ${uncle.value} is red. Color ${fixParent.value} and ${uncle.value} black, and color ${grandparent.value} red; the check may continue higher in the tree.`,
          msgKey: 'trees:steps.rbtRecolor',
          msgParams: { parent: fixParent.value, uncle: uncle.value, grandparent: grandparent.value },
          involved: [fixParent.value, uncle.value, grandparent.value],
          roles: roleValues({ current: fixCurrent, parent: fixParent, grandparent, uncle }),
          property: 4,
        });
        fixCurrent = grandparent;
      } else {
        if (fixCurrent === fixParent.left) {
          fixCurrent = fixParent;
          rotateRight(fixCurrent);
          emit({
            kind: 'rotate-right',
            operation: 'Right rotation (inner case)',
            explanation: `This is a right-left insertion. Rotate right at ${fixCurrent.value} to convert it into the right-right case.`,
            msgKey: 'trees:steps.rbtRotateRightInner',
            msgParams: { value: fixCurrent.value, parent: fixCurrent.parent.value },
            involved: [fixCurrent.value, fixCurrent.parent.value],
            roles: roleValues({ current: fixCurrent, parent: fixCurrent.parent, grandparent }),
          });
        }

        fixCurrent.parent.color = BLACK;
        fixCurrent.parent.parent.color = RED;
        const pivot = fixCurrent.parent.parent;
        rotateLeft(pivot);
        emit({
          kind: 'rotate-left',
          operation: 'Left rotation (outer case)',
          explanation: `Rotate left at ${pivot.value}. This restores balance while preserving the binary-search-tree order.`,
          msgKey: 'trees:steps.rbtRotateLeftOuter',
          msgParams: { value: pivot.value, parent: pivot.parent.value },
          involved: [pivot.value, pivot.parent.value],
          roles: roleValues({ current: fixCurrent, parent: fixCurrent.parent, grandparent: pivot }),
        });
      }
    }
  }

  if (target.root && target.root.color !== BLACK) {
    target.root.color = BLACK;
    emit({
      kind: 'recolor',
      operation: 'Color root black',
      explanation: 'The root must always be black, so color it black before finishing.',
      msgKey: 'trees:steps.rbtRootBlack',
      msgParams: { value: target.root.value },
      involved: [target.root.value],
      roles: { current: target.root.value },
      property: 2,
    });
  }

  const validation = validateProperties({ root: target.root });
  emit({
    kind: 'done',
    operation: validation.valid ? 'Balanced tree' : 'Tree validation failed',
    explanation: validation.valid
      ? 'Insertion is complete. The root is black, red nodes have no red children, and every root-to-NIL path has equal black height.'
      : `Insertion ended with a property check failure: ${validation.violations.join(' ')}`,
    msgKey: validation.valid ? 'trees:steps.rbtBalanced' : 'trees:steps.rbtInvalid',
    msgParams: { value, violations: validation.violations.join(' ') },
    involved: [target.root ? target.root.value : value],
    roles: { current: target.root ? target.root.value : value },
    property: validation.valid ? 'all' : null,
  });

  return { tree: { root: snapshotNode(target.root) }, steps, inserted: true };
}

function minimum(node) {
  let current = node;
  while (current.left) current = current.left;
  return current;
}

export function remove(tree, value) {
  validateValue(value);
  const target = { root: copy(tree) };
  const steps = [];
  const emit = (fields) => insertStep(steps, fields, target.root);
  const rotateLeft = (x) => {
    const y = x.right;
    x.right = y.left;
    if (y.left) y.left.parent = x;
    y.parent = x.parent;
    if (!x.parent) target.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  };
  const rotateRight = (x) => {
    const y = x.left;
    x.left = y.right;
    if (y.right) y.right.parent = x;
    y.parent = x.parent;
    if (!x.parent) target.root = y;
    else if (x === x.parent.right) x.parent.right = y;
    else x.parent.left = y;
    y.right = x;
    x.parent = y;
  };
  const transplant = (oldNode, newNode) => {
    if (!oldNode.parent) target.root = newNode;
    else if (oldNode === oldNode.parent.left) oldNode.parent.left = newNode;
    else oldNode.parent.right = newNode;
    if (newNode) newNode.parent = oldNode.parent;
  };

  emit({
    kind: 'delete-start',
    operation: `Search for ${value}`,
    explanation: `Search for ${value} using the binary-search-tree ordering.`,
    msgKey: 'trees:steps.rbtDeleteStart',
    msgParams: { value },
    involved: [value],
    roles: { current: null },
  });

  let targetNode = target.root;
  while (targetNode && targetNode.value !== value) {
    emit({
      kind: 'compare',
      operation: `Compare with ${targetNode.value}`,
      explanation: `${value} is ${value < targetNode.value ? 'less' : 'greater'} than ${targetNode.value}, so continue ${value < targetNode.value ? 'left' : 'right'}.`,
      msgKey: value < targetNode.value ? 'trees:steps.compareLeft' : 'trees:steps.compareRight',
      msgParams: { value, current: targetNode.value },
      involved: [value, targetNode.value],
      roles: { current: targetNode.value },
    });
    targetNode = value < targetNode.value ? targetNode.left : targetNode.right;
  }

  if (!targetNode) {
    emit({
      kind: 'not-found',
      operation: 'Value not found',
      explanation: `${value} is not in the tree, so no nodes are changed.`,
      msgKey: 'trees:steps.rbtValueNotFound',
      msgParams: { value },
      involved: [value],
      property: 'all',
    });
    return { tree, steps, deleted: false };
  }

  emit({
    kind: 'found',
    operation: `Found ${value}`,
    explanation: `Found ${value}. It has ${targetNode.left && targetNode.right ? 'two children' : targetNode.left || targetNode.right ? 'one child' : 'no children'}, so the matching deletion case is selected.`,
    msgKey: 'trees:steps.rbtDeleteFound',
    msgParams: { value },
    involved: [value],
    roles: { current: value, target: value },
  });

  let moved = targetNode;
  let removedColor = moved.color;
  let fixNode;
  let fixParent;

  if (!targetNode.left) {
    fixNode = targetNode.right;
    fixParent = targetNode.parent;
    transplant(targetNode, targetNode.right);
    if (fixNode) fixParent = fixNode.parent;
  } else if (!targetNode.right) {
    fixNode = targetNode.left;
    fixParent = targetNode.parent;
    transplant(targetNode, targetNode.left);
    if (fixNode) fixParent = fixNode.parent;
  } else {
    moved = minimum(targetNode.right);
    removedColor = moved.color;
    fixNode = moved.right;
    emit({
      kind: 'successor',
      operation: `Use successor ${moved.value}`,
      explanation: `${value} has two children. Use its in-order successor ${moved.value} (the smallest value in its right subtree) to preserve search-tree ordering.`,
      msgKey: 'trees:steps.rbtUseSuccessor',
      msgParams: { value, successor: moved.value },
      involved: [value, moved.value],
      roles: { target: value, current: moved.value, successor: moved.value },
    });
    if (moved.parent === targetNode) {
      fixParent = moved;
      if (fixNode) fixNode.parent = moved;
    } else {
      fixParent = moved.parent;
      transplant(moved, moved.right);
      moved.right = targetNode.right;
      moved.right.parent = moved;
    }
    transplant(targetNode, moved);
    moved.left = targetNode.left;
    moved.left.parent = moved;
    moved.color = targetNode.color;
  }

  emit({
    kind: 'delete',
    operation: `Remove ${value}`,
    explanation: `Remove ${value} from its position. ${removedColor === BLACK ? 'A black node was removed, so the tree may need black-height repair.' : 'The removed node was red, so black height is unchanged.'}`,
    msgKey: 'trees:steps.rbtRemove',
    msgParams: { value },
    involved: [value, ...(moved !== targetNode ? [moved.value] : [])],
    roles: { target: value, current: moved !== targetNode ? moved.value : value },
    property: removedColor === BLACK ? 5 : null,
  });

  if (removedColor === BLACK) {
    emit({
      kind: 'repair',
      operation: 'Begin deletion repair',
      explanation: 'A black node was removed. Repair any extra blackness so every path to a NIL leaf still has the same number of black nodes.',
      msgKey: 'trees:steps.rbtBeginRepair',
      msgParams: { value },
      involved: [fixParent ? fixParent.value : null].filter((item) => item !== null),
      roles: { current: fixNode ? fixNode.value : null, parent: fixParent ? fixParent.value : null },
      property: 5,
    });

    let current = fixNode;
    let currentParent = fixParent;

    while (current !== target.root && colorOf(current) === BLACK) {
      if (!currentParent) break;

      if (current === currentParent.left) {
        let sibling = currentParent.right;
        if (colorOf(sibling) === RED) {
          emit({
            kind: 'repair',
            operation: 'Deletion fix: red sibling',
            explanation: `The sibling ${sibling.value} is red. Recolor it black and the parent red, then rotate left to expose a black sibling.`,
            msgKey: 'trees:steps.rbtFixRedSibling',
            msgParams: { parent: currentParent.value, sibling: sibling.value },
            involved: [currentParent.value, sibling.value],
            roles: roleValues({ current, parent: currentParent, sibling }),
          });
          sibling.color = BLACK;
          currentParent.color = RED;
          rotateLeft(currentParent);
          emit({
            kind: 'rotate-left',
            operation: 'Left rotation at parent',
            explanation: `Rotate left at ${currentParent.value}; continue the repair with the new sibling.`,
            msgKey: 'trees:steps.rbtFixRotate',
            msgParams: { value: currentParent.value },
            involved: [currentParent.value, currentParent.parent.value],
            roles: roleValues({ current, parent: currentParent, sibling: currentParent.right }),
          });
          sibling = currentParent.right;
        }

        if (colorOf(sibling ? sibling.left : null) === BLACK
          && colorOf(sibling ? sibling.right : null) === BLACK) {
          emit({
            kind: 'repair',
            operation: 'Deletion fix: black sibling with black children',
            explanation: sibling
              ? `Sibling ${sibling.value} and both of its children are black. Color the sibling red and move the extra blackness up to the parent.`
              : 'The sibling is a NIL leaf (black), and its children are also NIL leaves. Move the extra blackness up to the parent.',
            msgKey: 'trees:steps.rbtFixBlackSibling',
            msgParams: { parent: currentParent.value, sibling: sibling ? sibling.value : 'NIL' },
            involved: [currentParent.value, ...(sibling ? [sibling.value] : [])],
            roles: roleValues({ current, parent: currentParent, sibling }),
            property: 5,
          });
          if (sibling) sibling.color = RED;
          current = currentParent;
          currentParent = current.parent;
        } else {
          if (colorOf(sibling ? sibling.right : null) === BLACK) {
            emit({
              kind: 'repair',
              operation: 'Deletion fix: red near child',
              explanation: `The sibling's near child is red but its far child is black. Recolor and rotate the sibling to turn the near child into a far child.`,
              msgKey: 'trees:steps.rbtFixRedNear',
              msgParams: { parent: currentParent.value, sibling: sibling.value },
              involved: [currentParent.value, sibling.value, sibling.left.value],
              roles: roleValues({ current, parent: currentParent, sibling, nearChild: sibling.left, farChild: sibling.right }),
            });
            sibling.left.color = BLACK;
            sibling.color = RED;
            rotateRight(sibling);
            sibling = currentParent.right;
            emit({
              kind: 'rotate-right',
              operation: 'Right rotation at sibling',
              explanation: 'The near-child case is now converted to the far-child case.',
              msgKey: 'trees:steps.rbtFixRotateSibling',
              msgParams: { value: sibling.parent.value },
              involved: [sibling.parent.value, sibling.value],
              roles: roleValues({ current, parent: currentParent, sibling, nearChild: sibling.left, farChild: sibling.right }),
            });
          }

          emit({
            kind: 'repair',
            operation: 'Deletion fix: red far child',
            explanation: "The sibling has a red far child. Copy the parent's color to the sibling, blacken the parent and far child, then rotate to restore black height.",
            msgKey: 'trees:steps.rbtFixRedFar',
            msgParams: { parent: currentParent.value, sibling: sibling.value },
            involved: [currentParent.value, sibling.value, ...(sibling.right ? [sibling.right.value] : [])],
            roles: roleValues({ current, parent: currentParent, sibling, nearChild: sibling.left, farChild: sibling.right }),
          });
          sibling.color = currentParent.color;
          currentParent.color = BLACK;
          if (sibling.right) sibling.right.color = BLACK;
          rotateLeft(currentParent);
          emit({
            kind: 'rotate-left',
            operation: 'Left rotation completes deletion repair',
            explanation: 'The rotation redistributes the black height. The extra blackness is resolved.',
            msgKey: 'trees:steps.rbtFixRotationComplete',
            msgParams: { value: currentParent.value },
            involved: [currentParent.value, currentParent.parent.value],
            roles: roleValues({ current: currentParent.parent, parent: currentParent, sibling }),
          });
          current = target.root;
          currentParent = null;
        }
      } else {
        let sibling = currentParent.left;
        if (colorOf(sibling) === RED) {
          emit({
            kind: 'repair',
            operation: 'Deletion fix: red sibling (mirror)',
            explanation: `The sibling ${sibling.value} is red on the mirrored side. Recolor it black and the parent red, then rotate right to expose a black sibling.`,
            msgKey: 'trees:steps.rbtFixRedSiblingMirror',
            msgParams: { parent: currentParent.value, sibling: sibling.value },
            involved: [currentParent.value, sibling.value],
            roles: roleValues({ current, parent: currentParent, sibling }),
          });
          sibling.color = BLACK;
          currentParent.color = RED;
          rotateRight(currentParent);
          emit({
            kind: 'rotate-right',
            operation: 'Right rotation at parent',
            explanation: `Rotate right at ${currentParent.value}; continue the repair with the new sibling.`,
            msgKey: 'trees:steps.rbtFixRotateMirror',
            msgParams: { value: currentParent.value },
            involved: [currentParent.value, currentParent.parent.value],
            roles: roleValues({ current, parent: currentParent, sibling: currentParent.left }),
          });
          sibling = currentParent.left;
        }

        if (colorOf(sibling ? sibling.right : null) === BLACK
          && colorOf(sibling ? sibling.left : null) === BLACK) {
          emit({
            kind: 'repair',
            operation: 'Deletion fix: black sibling with black children (mirror)',
            explanation: sibling
              ? `Sibling ${sibling.value} and both of its children are black. Color the sibling red and move the extra blackness up to the parent.`
              : 'The sibling is a NIL leaf (black), and its children are also NIL leaves. Move the extra blackness up to the parent.',
            msgKey: 'trees:steps.rbtFixBlackSiblingMirror',
            msgParams: { parent: currentParent.value, sibling: sibling ? sibling.value : 'NIL' },
            involved: [currentParent.value, ...(sibling ? [sibling.value] : [])],
            roles: roleValues({ current, parent: currentParent, sibling }),
            property: 5,
          });
          if (sibling) sibling.color = RED;
          current = currentParent;
          currentParent = current.parent;
        } else {
          if (colorOf(sibling ? sibling.left : null) === BLACK) {
            emit({
              kind: 'repair',
              operation: 'Deletion fix: red near child (mirror)',
              explanation: `The sibling's near child is red but its far child is black. Recolor and rotate the sibling to turn the near child into a far child.`,
              msgKey: 'trees:steps.rbtFixRedNearMirror',
              msgParams: { parent: currentParent.value, sibling: sibling.value },
              involved: [currentParent.value, sibling.value, sibling.right.value],
              roles: roleValues({ current, parent: currentParent, sibling, nearChild: sibling.right, farChild: sibling.left }),
            });
            sibling.right.color = BLACK;
            sibling.color = RED;
            rotateLeft(sibling);
            sibling = currentParent.left;
            emit({
              kind: 'rotate-left',
              operation: 'Left rotation at sibling',
              explanation: 'The mirrored near-child case is now converted to the far-child case.',
              msgKey: 'trees:steps.rbtFixRotateSiblingMirror',
              msgParams: { value: sibling.parent.value },
              involved: [sibling.parent.value, sibling.value],
              roles: roleValues({ current, parent: currentParent, sibling, nearChild: sibling.right, farChild: sibling.left }),
            });
          }

          emit({
            kind: 'repair',
            operation: 'Deletion fix: red far child (mirror)',
            explanation: "The sibling has a red far child. Copy the parent's color to the sibling, blacken the parent and far child, then rotate to restore black height.",
            msgKey: 'trees:steps.rbtFixRedFarMirror',
            msgParams: { parent: currentParent.value, sibling: sibling.value },
            involved: [currentParent.value, sibling.value, ...(sibling.left ? [sibling.left.value] : [])],
            roles: roleValues({ current, parent: currentParent, sibling, nearChild: sibling.right, farChild: sibling.left }),
          });
          sibling.color = currentParent.color;
          currentParent.color = BLACK;
          if (sibling.left) sibling.left.color = BLACK;
          rotateRight(currentParent);
          emit({
            kind: 'rotate-right',
            operation: 'Right rotation completes deletion repair',
            explanation: 'The mirrored rotation redistributes the black height. The extra blackness is resolved.',
            msgKey: 'trees:steps.rbtFixRotationCompleteMirror',
            msgParams: { value: currentParent.value },
            involved: [currentParent.value, currentParent.parent.value],
            roles: roleValues({ current: currentParent.parent, parent: currentParent, sibling }),
          });
          current = target.root;
          currentParent = null;
        }
      }
    }

    if (current && current.color !== BLACK) {
      current.color = BLACK;
      emit({
        kind: 'recolor',
        operation: 'Resolve extra blackness',
        explanation: `Color ${current.value} black. The missing black node is restored without another rotation.`,
        msgKey: 'trees:steps.rbtFixResolve',
        msgParams: { value: current.value },
        involved: [current.value],
        roles: { current: current.value },
        property: 5,
      });
    }
  }

  if (target.root) {
    target.root.color = BLACK;
    target.root.parent = null;
  }

  const validation = validateProperties({ root: target.root });
  emit({
    kind: 'done',
    operation: validation.valid ? 'Balanced tree' : 'Tree validation failed',
    explanation: validation.valid
      ? 'Deletion is complete. The root is black, red nodes have no red children, and all root-to-NIL paths have equal black height.'
      : `Deletion ended with a property check failure: ${validation.violations.join(' ')}`,
    msgKey: validation.valid ? 'trees:steps.rbtBalanced' : 'trees:steps.rbtInvalid',
    msgParams: { value, violations: validation.violations.join(' ') },
    involved: [target.root ? target.root.value : value],
    roles: { current: target.root ? target.root.value : null },
    property: validation.valid ? 'all' : null,
  });

  return { tree: { root: snapshotNode(target.root) }, steps, deleted: true };
}

export function search(tree, value) {
  validateValue(value);
  let current = tree.root;
  while (current) {
    if (value === current.value) return current;
    current = value < current.value ? current.left : current.right;
  }
  return null;
}

export function inspect(tree) {
  return {
    root: snapshotNode(tree.root),
    count: countNodes(tree.root),
    height: treeHeightSafe(tree.root),
    validation: validateProperties(tree),
  };
}

function treeHeightSafe(node) {
  return node ? 1 + Math.max(treeHeightSafe(node.left), treeHeightSafe(node.right)) : 0;
}
