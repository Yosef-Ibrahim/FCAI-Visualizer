export interface HeapBuildStep {
  arr: number[];
  current: number[];
  msg: string;
  msgKey: string;
  msgParams: { v: number };
  codeLine: number;
  codeLines: { js: number; python: number; cpp: number; java: number; csharp: number };
}

// Heap build steps for the registry/Compare view (no visualizer route).
export function buildHeapSteps(values: number[]): HeapBuildStep[] {
  return values.map((value, index) => ({
    arr: values.slice(0, index + 1),
    current: [index],
    msg: `Building heap: inserted ${value}`,
    msgKey: 'steps:tree.heap.building',
    msgParams: { v: value },
    codeLine: 1,
    codeLines: { js: 1, python: 1, cpp: 1, java: 1, csharp: 1 },
  }));
}
