import type { PlaygroundPatternId, TraceStep } from '../types/dsa';
import { traceLc11, traceLc125, traceLc167, traceLc344, traceLc42 } from './two-pointers/oppositeTracers';
import { traceLc26, traceLc27, traceLc283, traceLc443, traceLc80 } from './two-pointers/sameDirectionTracers';
import {
  traceLc141,
  traceLc75,
  traceLc876,
  traceLc88,
  traceLc881,
} from './two-pointers/linkedListMergePartitionTracers';
import { traceLc15, traceLc16, traceLc18 } from './two-pointers/kSumTracers';
import {
  traceLc268,
  traceLc287,
  traceLc41,
  traceLc442,
  traceLc448,
  traceLc645,
  traceStandardCyclic0ToNMinus1,
  traceStandardCyclic1ToN,
} from './cyclic-sort/cyclicSortTracers';

export function generateProblemTrace(problemId: string, input: Record<string, unknown>): TraceStep[] {
  const nums = Array.isArray(input.nums) ? (input.nums as number[]) : [2, 7, 11, 15];
  const nums1 = Array.isArray(input.nums1) ? (input.nums1 as number[]) : [1, 2, 3];
  const nums2 = Array.isArray(input.nums2) ? (input.nums2 as number[]) : [2, 5, 6];
  const chars = Array.isArray(input.chars) ? (input.chars as string[]) : ['h', 'e', 'l', 'l', 'o'];
  const text = typeof input.text === 'string' ? input.text : 'A man, a plan, a canal: Panama';
  const target = typeof input.target === 'number' ? input.target : 9;
  const val = typeof input.val === 'number' ? input.val : 2;
  const cyclePos = typeof input.cyclePos === 'number' ? input.cyclePos : 1;

  switch (problemId) {
    case 'lc-167':
      return traceLc167(nums, target);
    case 'lc-125':
      return traceLc125(text);
    case 'lc-344':
      return traceLc344(chars);
    case 'lc-26':
      return traceLc26(nums);
    case 'lc-283':
      return traceLc283(nums);
    case 'lc-27':
      return traceLc27(nums, val);
    case 'lc-141':
      return traceLc141(nums, cyclePos);
    case 'lc-876':
      return traceLc876(nums);
    case 'lc-88':
      return traceLc88(nums1, nums2);
    case 'lc-11':
      return traceLc11(nums);
    case 'lc-15':
      return traceLc15(nums);
    case 'lc-16':
      return traceLc16(nums, target);
    case 'lc-18':
      return traceLc18(nums, target);
    case 'lc-75':
      return traceLc75(nums);
    case 'lc-80':
      return traceLc80(nums);
    case 'lc-443':
      return traceLc443(chars);
    case 'lc-881':
      return traceLc881(nums, target);
    case 'lc-42':
      return traceLc42(nums);
    // Cyclic Sort & Index Placement + Floyd LC 287
    case 'standard-1-to-n':
      return traceStandardCyclic1ToN(nums);
    case 'standard-0-to-n-1':
      return traceStandardCyclic0ToNMinus1(nums);
    case 'lc-268':
      return traceLc268(nums);
    case 'lc-448':
      return traceLc448(nums);
    case 'lc-442':
      return traceLc442(nums);
    case 'lc-287':
      return traceLc287(nums);
    case 'lc-645':
      return traceLc645(nums);
    case 'lc-41':
      return traceLc41(nums);
    default:
      return traceLc167(nums, target);
  }
}

export function generatePlaygroundTrace(
  patternId: PlaygroundPatternId,
  nums: number[],
  extra?: { nums2?: number[]; target?: number; cyclePos?: number }
): TraceStep[] {
  const safeNums = nums.length > 0 ? nums : [4, 2, 1, 5, 3];
  switch (patternId) {
    case 'opposite-direction':
      return traceLc167(safeNums, extra?.target ?? 6);
    case 'same-direction':
      return traceLc26(safeNums);
    case 'fast-slow':
      return traceLc141(safeNums, extra?.cyclePos ?? (safeNums.length > 2 ? 1 : -1));
    case 'dutch-national-flag':
      return traceLc75(safeNums);
    case 'merge-from-ends':
      return traceLc88(safeNums, extra?.nums2 ?? [2, 4, 6]);
    case 'trapping-rain-water':
      return traceLc42(safeNums);
  }
}
