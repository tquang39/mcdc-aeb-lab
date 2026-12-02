export type Bit = 0 | 1;

export type ConditionKey = 'A' | 'B' | 'C';

export type RowId = 'D0' | 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6' | 'D7';

export interface TruthInputs {
  A: Bit;
  B: Bit;
  C: Bit;
}

export interface TruthRow extends TruthInputs {
  id: RowId;
  index: number;
  subExpr: Bit;
  F: Bit;
  meaning: string;
}

export interface ConditionMeta {
  key: ConditionKey;
  label: string;
  shortLabel: string;
  thresholdDesc: string;
}

export interface PresetSuite {
  id: string;
  label: string;
  rowIds: RowId[];
  note: string;
}

export interface FaultMutation {
  id: string;
  label: string;
  faultyFormula: string;
  causeDesc: string;
  evalFaulty: (inputs: TruthInputs) => Bit;
  realWorldImpact: string;
  recommendedDemoRow: RowId;
}

export interface BooleanScenario {
  id: 'aeb' | 'gate';
  title: string;
  formula: string;
  subExprLabel: string;
  outputLabelTrue: string;
  outputLabelFalse: string;
  conditions: Record<ConditionKey, ConditionMeta>;
  evalSubExpr: (inputs: TruthInputs) => Bit;
  evalF: (inputs: TruthInputs) => Bit;
  rowMeanings: Record<RowId, string>;
  presets: PresetSuite[];
  mutations: FaultMutation[];
}

export interface IndependencePair {
  variable: ConditionKey;
  rowZero: RowId;
  rowOne: RowId;
  fixedDesc: string;
}

export interface CoverageReport {
  selectedIds: RowId[];
  dcPassed: boolean;
  dcHasZero: boolean;
  dcHasOne: boolean;
  ccPassed: boolean;
  ccDetails: Record<ConditionKey, { hasZero: boolean; hasOne: boolean; passed: boolean }>;
  cdcPassed: boolean;
  pairsByVar: Record<ConditionKey, IndependencePair[]>;
  coveredVarsCount: number;
  mcdcPercent: number;
  mcdcPassed: boolean;
  isMinimal: boolean;
  isRedundantMcdc: boolean;
  minHammingDistance: number | null;
  componentCount: number;
}

export interface MutationRowResult {
  row: TruthRow;
  expected: Bit;
  actual: Bit;
  mismatch: boolean;
}

export interface MutationRunReport {
  mutation: FaultMutation;
  results: MutationRowResult[];
  killedByRows: RowId[];
  detected: boolean;
}

export interface ArenaSubmission {
  id: string;
  studentName: string;
  challengeTitle: string;
  elapsedSeconds: number;
  passed: boolean;
  note: string;
  createdAt: string;
}
