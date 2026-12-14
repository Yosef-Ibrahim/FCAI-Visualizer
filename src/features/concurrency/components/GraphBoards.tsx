// Lazy entry for the two React Flow boards, so `@xyflow/react` lands in its own
// chunk instead of the page bundle.

import PrecedenceGraphPanel from './panels/PrecedenceGraphPanel';
import WaitForGraphPanel from './panels/WaitForGraphPanel';

export default function GraphBoards() {
  return (
    <div className="mb-4 grid gap-4 lg:grid-cols-2">
      <WaitForGraphPanel />
      <PrecedenceGraphPanel />
    </div>
  );
}
