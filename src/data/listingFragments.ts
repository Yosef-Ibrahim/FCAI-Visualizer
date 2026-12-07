// Shared building blocks for the code listings shown in the tree and
// advanced-structure workbenches. Keeping the language keys, function lookup
// and semantic-line heuristics here means the listings and their line maps
// cannot drift apart between data modules.
export const LISTING_LANGUAGES = Object.freeze([
  'js',
  'python',
  'cpp',
  'csharp',
  'java',
] as const);

export type ListingLanguage = (typeof LISTING_LANGUAGES)[number];

export function splitLines(source: string): string[] {
  return source.split('\n');
}

export function findFunctionStart(
  lines: string[],
  functionName: string,
  language: string,
): number {
  return lines.findIndex((line) => {
    const trimmed = line.trim();
    return language === 'python'
      ? new RegExp(`^def ${functionName}\\s*\\(`, 'i').test(trimmed)
      : new RegExp(`(?:^|\\s)${functionName}\\s*\\(`, 'i').test(line) && !trimmed.startsWith('//');
  });
}

export function extractFunction(
  source: string,
  functionName: string,
  language: string,
): string[] {
  const lines = splitLines(source);
  const start = findFunctionStart(lines, functionName, language);
  if (start < 0) return [lines[0] ?? ''];
  if (language === 'python') {
    let end = start + 1;
    while (end < lines.length && (!lines[end].trim() || !/^ {4}def\s/.test(lines[end]))) end++;
    return lines.slice(start, end).filter((line) => line.length > 0);
  }
  let depth = 0;
  let opened = false;
  for (let end = start; end < lines.length; end++) {
    for (const char of lines[end]) {
      if (char === '{') { depth++; opened = true; }
      if (char === '}') depth--;
    }
    if (opened && depth === 0) return lines.slice(start, end + 1);
  }
  return lines.slice(start, start + 1);
}

/** Last line of the block that starts at `start` (brace or indent based). */
export function lineRangeEnd(lines: string[], start: number, language: string): number {
  if (start < 0) return -1;
  if (language === 'python') {
    const indent = lines[start].match(/^\s*/u)?.[0].length ?? 0;
    let end = start;
    for (let index = start + 1; index < lines.length; index += 1) {
      if (!lines[index].trim()) continue;
      if ((lines[index].match(/^\s*/u)?.[0].length ?? 0) <= indent) break;
      end = index;
    }
    return end;
  }
  let depth = 0;
  let opened = false;
  for (let index = start; index < lines.length; index += 1) {
    for (const char of lines[index]) {
      if (char === '{') {
        depth += 1;
        opened = true;
      }
      if (char === '}') depth -= 1;
    }
    if (opened && depth === 0) return index;
  }
  return lines.length - 1;
}

export function chooseSemanticLine(lines: string[], stepId: string): number {
  const id = stepId.toLowerCase();
  const find = (pattern: RegExp) => lines.findIndex((line) => pattern.test(line));
  const candidate = /split|rotate|borrow|merge/.test(id)
    ? find(/split|rotate|borrow|merge/i)
    : /found|complete|deleted|duplicate|not-found/.test(id)
      ? find(/return|end\s*=/i)
      : /create|insert|attach|mark|delete|prune|promote/.test(id)
        ? find(/insert|add|set|splice|push|remove|delete|end\s*=/i)
        : find(/while|for|if|compare/i);
  return candidate >= 0 ? candidate : Math.min(1, Math.max(0, lines.length - 1));
}

export function composeListing(...parts: Array<string | null | undefined>): string {
  return parts.filter((part): part is string => part != null && part !== '').join('\n');
}
