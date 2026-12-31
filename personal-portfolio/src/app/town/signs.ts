// Fits a project name onto the board painted on its building.
import type { BuildingId } from './layouts.ts';

/** `width` is the room inside the painted board, `lines` how many rows it holds. */
export type SignSpec = { width: number; lines: number };

export const SIGNS: Record<BuildingId, SignSpec> = {
  tre: { width: 138, lines: 1 },
  hoop: { width: 58, lines: 1 },
  book: { width: 74, lines: 2 },
  card: { width: 96, lines: 1 },
  car: { width: 68, lines: 2 },
  order: { width: 46, lines: 2 },
  inv: { width: 74, lines: 1 },
  mus: { width: 90, lines: 1 },
};

/** Upper-cased name, wrapped at spaces into at most `lines` rows. The last row takes the rest. */
export function signLines(name: string, { width, lines }: SignSpec, measure: (s: string) => number) {
  const rows: string[] = [];
  for (const word of name.toUpperCase().split(/\s+/).filter(Boolean)) {
    const last = rows[rows.length - 1];
    const joined = last === undefined ? word : `${last} ${word}`;
    if (last !== undefined && (measure(joined) <= width || rows.length === lines))
      rows[rows.length - 1] = joined;
    else rows.push(word);
  }
  return rows;
}
