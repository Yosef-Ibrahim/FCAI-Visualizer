export type CodeLinesMap = Record<string, number | number[]>;

export interface StepParams {
  arr?: number[];
  compare?: number[] | null;
  swap?: number[] | null;
  sorted?: number[] | null;
  current?: number | number[] | null;
  found?: number | number[] | boolean | null;
  msg?: string | null;
  codeLine?: number | null;
  codeLines?: CodeLinesMap | null;
  [key: string]: unknown;
}

export class Step {
  arr: number[] | undefined;
  compare: number[] | null;
  swap: number[] | null;
  sorted: number[] | null;
  current: number | number[] | null;
  found: number | number[] | boolean | null;
  msg: string;
  codeLine: number;
  codeLines: CodeLinesMap | null;
  [key: string]: unknown;

  constructor({
    arr,
    compare,
    swap,
    sorted,
    current,
    found,
    msg,
    codeLine,
    codeLines,
    ...extra
  }: StepParams = {}) {
    this.arr = arr;
    this.compare = compare ?? null;
    this.swap = swap ?? null;
    this.sorted = sorted ?? null;
    this.current = current ?? null;
    this.found = found ?? null;
    this.msg = msg ?? '';
    this.codeLine = codeLine ?? -1;
    this.codeLines = codeLines ?? null;
    Object.assign(this, extra);
  }
}
