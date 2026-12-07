/**
 * Screen-reader outline shared by the suffix trie and suffix tree. The label
 * text is supplied per structure so the component stays structure-agnostic.
 */
export default function AccessibleOutline({ node, labelFor, t }) {
  return (
    <li>
      <span>{labelFor(node, t)}</span>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <AccessibleOutline key={child.id} node={child} labelFor={labelFor} t={t} />
          ))}
        </ul>
      )}
    </li>
  );
}
