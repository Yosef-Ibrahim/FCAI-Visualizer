/**
 * Screen-reader outline shared by the suffix trie and suffix tree. The label
 * text is supplied per structure so the component stays structure-agnostic.
 */
export interface OutlineNode { id: number | string; children: OutlineNode[] }
export interface AccessibleOutlineProps<T extends OutlineNode = OutlineNode> {
  node: T;
  labelFor: (node: T, t: (key: string, params?: Record<string, unknown>) => string) => string;
  t: (key: string, params?: Record<string, unknown>) => string;
}
export default function AccessibleOutline<T extends OutlineNode>({ node, labelFor, t }: AccessibleOutlineProps<T>) {
  return (
    <li>
      <span>{labelFor(node, t)}</span>
      {node.children.length > 0 && (
        <ul>
          {(node.children as T[]).map((child) => (
            <AccessibleOutline key={child.id} node={child} labelFor={labelFor} t={t} />
          ))}
        </ul>
      )}
    </li>
  );
}
