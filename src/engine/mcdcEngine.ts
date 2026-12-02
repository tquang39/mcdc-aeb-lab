import type {
  Bit,
  BooleanScenario,
  ConditionKey,
  CoverageReport,
  FaultMutation,
  IndependencePair,
  MutationRunReport,
  RowId,
  TruthInputs,
  TruthRow
} from './types';

const CONDITION_KEYS: ConditionKey[] = ['A', 'B', 'C'];

export const ALL_ROW_IDS: RowId[] = ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'];

export function rowIdFromIndex(index: number): RowId {
  return `D${index}` as RowId;
}

export function indexToInputs(index: number): TruthInputs {
  return {
    A: ((index >> 2) & 1) as Bit,
    B: ((index >> 1) & 1) as Bit,
    C: (index & 1) as Bit
  };
}

export function generateTruthTable(scenario: BooleanScenario): TruthRow[] {
  return ALL_ROW_IDS.map((id, index) => {
    const inputs = indexToInputs(index);
    return {
      id,
      index,
      ...inputs,
      subExpr: scenario.evalSubExpr(inputs),
      F: scenario.evalF(inputs),
      meaning: scenario.rowMeanings[id]
    };
  });
}

export function hammingDistance(a: TruthInputs, b: TruthInputs): number {
  return (a.A !== b.A ? 1 : 0) + (a.B !== b.B ? 1 : 0) + (a.C !== b.C ? 1 : 0);
}

export function differingVariable(a: TruthInputs, b: TruthInputs): ConditionKey | null {
  const diffs: ConditionKey[] = [];
  for (const key of CONDITION_KEYS) {
    if (a[key] !== b[key]) {
      diffs.push(key);
    }
  }
  return diffs.length === 1 ? diffs[0] : null;
}

export function findAllIndependencePairs(
  scenario: BooleanScenario
): Record<ConditionKey, IndependencePair[]> {
  const table = generateTruthTable(scenario);
  const result: Record<ConditionKey, IndependencePair[]> = { A: [], B: [], C: [] };

  for (let i = 0; i < table.length; i++) {
    for (let j = i + 1; j < table.length; j++) {
      const r1 = table[i];
      const r2 = table[j];
      const diffVar = differingVariable(r1, r2);
      if (!diffVar || r1.F === r2.F) {
        continue;
      }
      const rowZero = r1[diffVar] === 0 ? r1 : r2;
      const rowOne = r1[diffVar] === 1 ? r1 : r2;
      const fixedParts = CONDITION_KEYS.filter((k) => k !== diffVar).map(
        (k) => `${k}=${rowZero[k]}`
      );
      result[diffVar].push({
        variable: diffVar,
        rowZero: rowZero.id,
        rowOne: rowOne.id,
        fixedDesc: fixedParts.join(', ')
      });
    }
  }

  return result;
}

function countConnectedComponents(nodes: RowId[], edges: Array<[RowId, RowId]>): number {
  if (nodes.length === 0) return 0;
  const adj = new Map<RowId, RowId[]>();
  for (const n of nodes) adj.set(n, []);
  for (const [u, v] of edges) {
    adj.get(u)?.push(v);
    adj.get(v)?.push(u);
  }
  const visited = new Set<RowId>();
  let count = 0;
  for (const n of nodes) {
    if (visited.has(n)) continue;
    count++;
    const queue: RowId[] = [n];
    visited.add(n);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const next of adj.get(curr) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
  }
  return count;
}

export function evaluateTestSuite(
  scenario: BooleanScenario,
  selectedIds: RowId[]
): CoverageReport {
  const uniqueIds = Array.from(new Set(selectedIds)).sort();
  const table = generateTruthTable(scenario);
  const rows = uniqueIds
    .map((id) => table.find((r) => r.id === id))
    .filter((r): r is TruthRow => Boolean(r));

  const dcHasZero = rows.some((r) => r.F === 0);
  const dcHasOne = rows.some((r) => r.F === 1);
  const dcPassed = dcHasZero && dcHasOne;

  const ccDetails = {
    A: {
      hasZero: rows.some((r) => r.A === 0),
      hasOne: rows.some((r) => r.A === 1),
      passed: false
    },
    B: {
      hasZero: rows.some((r) => r.B === 0),
      hasOne: rows.some((r) => r.B === 1),
      passed: false
    },
    C: {
      hasZero: rows.some((r) => r.C === 0),
      hasOne: rows.some((r) => r.C === 1),
      passed: false
    }
  };
  for (const key of CONDITION_KEYS) {
    ccDetails[key].passed = ccDetails[key].hasZero && ccDetails[key].hasOne;
  }
  const ccPassed = CONDITION_KEYS.every((k) => ccDetails[k].passed);
  const cdcPassed = dcPassed && ccPassed;

  const pairsByVar: Record<ConditionKey, IndependencePair[]> = { A: [], B: [], C: [] };
  const edges: Array<[RowId, RowId]> = [];
  let minHammingDistance: number | null = null;

  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const r1 = rows[i];
      const r2 = rows[j];
      const dist = hammingDistance(r1, r2);
      if (minHammingDistance === null || dist < minHammingDistance) {
        minHammingDistance = dist;
      }
      if (dist === 1 && r1.F !== r2.F) {
        const diffVar = differingVariable(r1, r2);
        if (diffVar) {
          const rowZero = r1[diffVar] === 0 ? r1 : r2;
          const rowOne = r1[diffVar] === 1 ? r1 : r2;
          const fixedParts = CONDITION_KEYS.filter((k) => k !== diffVar).map(
            (k) => `${k}=${rowZero[k]}`
          );
          pairsByVar[diffVar].push({
            variable: diffVar,
            rowZero: rowZero.id,
            rowOne: rowOne.id,
            fixedDesc: fixedParts.join(', ')
          });
          edges.push([r1.id, r2.id]);
        }
      }
    }
  }

  const coveredVarsCount = CONDITION_KEYS.filter((k) => pairsByVar[k].length > 0).length;
  const mcdcPercent = Math.round((coveredVarsCount / 3) * 1000) / 10;
  const mcdcPassed = coveredVarsCount === 3;
  const isMinimal = mcdcPassed && uniqueIds.length === 4;
  const isRedundantMcdc = mcdcPassed && uniqueIds.length > 4;
  const componentCount = countConnectedComponents(uniqueIds, edges);

  return {
    selectedIds: uniqueIds,
    dcPassed,
    dcHasZero,
    dcHasOne,
    ccPassed,
    ccDetails,
    cdcPassed,
    pairsByVar,
    coveredVarsCount,
    mcdcPercent,
    mcdcPassed,
    isMinimal,
    isRedundantMcdc,
    minHammingDistance,
    componentCount
  };
}

export function runMutationSuite(
  scenario: BooleanScenario,
  mutation: FaultMutation,
  selectedIds: RowId[]
): MutationRunReport {
  const table = generateTruthTable(scenario);
  const rows = selectedIds
    .map((id) => table.find((r) => r.id === id))
    .filter((r): r is TruthRow => Boolean(r));

  const results = rows.map((row) => {
    const expected = row.F;
    const actual = mutation.evalFaulty(row);
    return {
      row,
      expected,
      actual,
      mismatch: expected !== actual
    };
  });

  const killedByRows = results.filter((r) => r.mismatch).map((r) => r.row.id);
  return {
    mutation,
    results,
    killedByRows,
    detected: killedByRows.length > 0
  };
}
