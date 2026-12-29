import { TWO_POINTERS_EASY } from './twoPointersEasy';
import { TWO_POINTERS_MEDIUM_HARD } from './twoPointersMediumHard';
import { CYCLIC_SORT_PROBLEMS } from './cyclicSortProblems';
import type { ProblemItem } from '../../types/dsa';

export const DEFAULT_PROBLEMS: ProblemItem[] = [
  ...TWO_POINTERS_EASY,
  ...TWO_POINTERS_MEDIUM_HARD,
  ...CYCLIC_SORT_PROBLEMS,
];
