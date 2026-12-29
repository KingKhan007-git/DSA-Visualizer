import { DEFAULT_PATTERNS as TWO_POINTERS_PATTERNS } from './twoPointersPatterns';
import { CYCLIC_SORT_PATTERNS } from './cyclicSortPatterns';
import type { PatternItem } from '../../types/dsa';

export const ALL_DEFAULT_PATTERNS: PatternItem[] = [
  ...TWO_POINTERS_PATTERNS,
  ...CYCLIC_SORT_PATTERNS,
];
