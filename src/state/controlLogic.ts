import { evaluateTestSuite, generateTruthTable } from '../engine/mcdcEngine';
import { GATE_SCENARIO } from '../engine/scenarios';
import type { ArenaSubmission, RowId } from '../engine/types';

export type StageId = 1 | 2 | 3 | 4 | 5 | 6;
export type ArenaChallengeMode = 'pair_b' | 'pair_c' | 'min_4';

export interface PresentationControlState {
  unlockedStages: StageId[];
  currentLiveStage: StageId;
  autoFollow: boolean;
  arenaOpen: boolean;
  arenaEndsAt: number | null;
  arenaRevealed: boolean;
  arenaMode: ArenaChallengeMode;
  updatedAt: number;
}

export const ALL_STAGES: StageId[] = [1, 2, 3, 4, 5, 6];

export const LOCAL_DEFAULT_CONTROL: PresentationControlState = {
  unlockedStages: [1, 2, 3, 4, 5, 6],
  currentLiveStage: 1,
  autoFollow: false,
  arenaOpen: true,
  arenaEndsAt: null,
  arenaRevealed: false,
  arenaMode: 'pair_b',
  updatedAt: 0
};

export const REALTIME_DEFAULT_CONTROL: PresentationControlState = {
  unlockedStages: [1],
  currentLiveStage: 1,
  autoFollow: true,
  arenaOpen: false,
  arenaEndsAt: null,
  arenaRevealed: false,
  arenaMode: 'pair_b',
  updatedAt: 0
};

function isValidStageId(value: unknown): value is StageId {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 6;
}

function isValidArenaMode(value: unknown): value is ArenaChallengeMode {
  return value === 'pair_b' || value === 'pair_c' || value === 'min_4';
}

export function sanitizeControlState(
  raw: unknown,
  fallback: PresentationControlState
): PresentationControlState {
  if (!raw || typeof raw !== 'object') {
    return { ...fallback, unlockedStages: [...fallback.unlockedStages] };
  }
  const rec = raw as Record<string, unknown>;

  const rawStages = Array.isArray(rec.unlockedStages) ? rec.unlockedStages : [];
  const validUnique = Array.from(new Set(rawStages.filter(isValidStageId))).sort(
    (a, b) => a - b
  );
  const unlockedStages = validUnique.length > 0 ? validUnique : [...fallback.unlockedStages];

  let currentLiveStage: StageId = isValidStageId(rec.currentLiveStage)
    ? rec.currentLiveStage
    : fallback.currentLiveStage;

  if (!unlockedStages.includes(currentLiveStage)) {
    currentLiveStage = unlockedStages[unlockedStages.length - 1];
  }

  return {
    unlockedStages,
    currentLiveStage,
    autoFollow: typeof rec.autoFollow === 'boolean' ? rec.autoFollow : fallback.autoFollow,
    arenaOpen: typeof rec.arenaOpen === 'boolean' ? rec.arenaOpen : fallback.arenaOpen,
    arenaEndsAt:
      typeof rec.arenaEndsAt === 'number' && Number.isFinite(rec.arenaEndsAt)
        ? rec.arenaEndsAt
        : null,
    arenaRevealed:
      typeof rec.arenaRevealed === 'boolean' ? rec.arenaRevealed : fallback.arenaRevealed,
    arenaMode: isValidArenaMode(rec.arenaMode) ? rec.arenaMode : fallback.arenaMode,
    updatedAt: typeof rec.updatedAt === 'number' ? rec.updatedAt : Date.now()
  };
}

export function canAccessStage(
  stage: StageId,
  control: PresentationControlState,
  isAdmin: boolean
): boolean {
  if (isAdmin) return true;
  return control.unlockedStages.includes(stage);
}

export function toggleStageLock(
  control: PresentationControlState,
  stage: StageId
): PresentationControlState {
  const isCurrentlyOpen = control.unlockedStages.includes(stage);
  if (isCurrentlyOpen) {
    if (control.unlockedStages.length <= 1) {
      return control;
    }
    const nextUnlocked = control.unlockedStages.filter((s) => s !== stage);
    const nextLive =
      control.currentLiveStage === stage
        ? nextUnlocked[nextUnlocked.length - 1]
        : control.currentLiveStage;
    return {
      ...control,
      unlockedStages: nextUnlocked,
      currentLiveStage: nextLive,
      updatedAt: Date.now()
    };
  }

  const nextUnlocked = Array.from(new Set([...control.unlockedStages, stage])).sort(
    (a, b) => a - b
  );
  return {
    ...control,
    unlockedStages: nextUnlocked,
    updatedAt: Date.now()
  };
}

export function advanceToNextStage(
  control: PresentationControlState
): PresentationControlState {
  const nextCandidate = ALL_STAGES.find(
    (s) => s > control.currentLiveStage || !control.unlockedStages.includes(s)
  );
  const targetStage: StageId = nextCandidate ?? 6;
  const nextUnlocked = Array.from(new Set([...control.unlockedStages, targetStage])).sort(
    (a, b) => a - b
  );

  return {
    ...control,
    unlockedStages: nextUnlocked,
    currentLiveStage: targetStage,
    updatedAt: Date.now()
  };
}

export function unlockAllStages(
  control: PresentationControlState
): PresentationControlState {
  return {
    ...control,
    unlockedStages: [...ALL_STAGES],
    updatedAt: Date.now()
  };
}

export function resetSessionControl(): PresentationControlState {
  return {
    unlockedStages: [1],
    currentLiveStage: 1,
    autoFollow: true,
    arenaOpen: false,
    arenaEndsAt: null,
    arenaRevealed: false,
    arenaMode: 'pair_b',
    updatedAt: Date.now()
  };
}

export interface ArenaEvalResult {
  passed: boolean;
  kind: 'safe' | 'warn' | 'danger';
  message: string;
}

export function evaluateArenaAnswer(
  mode: ArenaChallengeMode,
  pickedIds: RowId[]
): ArenaEvalResult {
  const sorted = Array.from(new Set(pickedIds)).sort();
  const table = generateTruthTable(GATE_SCENARIO);

  if (mode === 'pair_b') {
    if (sorted.length !== 2) {
      return {
        passed: false,
        kind: 'warn',
        message: 'Một cặp độc lập phải gồm đúng 2 dòng trên bảng chân trị.'
      };
    }
    if (sorted[0] === 'D1' && sorted[1] === 'D3') {
      return {
        passed: true,
        kind: 'safe',
        message:
          'Chính xác tuyệt đối! Cặp (D1, D3): giữ A=0 (chống che lấp), giữ C=1 (mở nhánh B∧C), chỉ B đổi 0->1 làm F đổi 0->1.'
      };
    }
    const rows = sorted.map((id) => table.find((r) => r.id === id)).filter(Boolean);
    if (rows.some((r) => r!.A === 1)) {
      return {
        passed: false,
        kind: 'danger',
        message:
          'Bẫy che lấp! Có dòng chứa A = 1 (thẻ từ hợp lệ đã ép cổng mở F = 1 bất kể B). Phải khóa A = 0!'
      };
    }
    return {
      passed: false,
      kind: 'danger',
      message: 'Chưa đúng: cặp bạn chọn chưa giữ nguyên (A=0, C=1) và làm F đảo chiều chỉ do biến B.'
    };
  }

  if (mode === 'pair_c') {
    if (sorted.length !== 2) {
      return {
        passed: false,
        kind: 'warn',
        message: 'Một cặp độc lập phải gồm đúng 2 dòng trên bảng chân trị.'
      };
    }
    if (sorted[0] === 'D2' && sorted[1] === 'D3') {
      return {
        passed: true,
        kind: 'safe',
        message:
          'Chính xác! Cặp (D2, D3): giữ A=0 và B=1, chỉ mã PIN (C) đổi 0->1 làm cổng đổi từ Đóng sang Mở.'
      };
    }
    return {
      passed: false,
      kind: 'danger',
      message: 'Chưa đúng: để cô lập C trong F = A ∨ (B ∧ C), phải khóa A = 0 và bật B = 1.'
    };
  }

  const report = evaluateTestSuite(GATE_SCENARIO, sorted);
  if (report.isMinimal) {
    return {
      passed: true,
      kind: 'safe',
      message: `Xuất sắc! Bộ {${sorted.join(', ')}} đạt 100% Unique-Cause MC/DC với đúng tối thiểu N+1 = 4 ca.`
    };
  }
  if (report.isRedundantMcdc) {
    return {
      passed: false,
      kind: 'warn',
      message: `Đạt 100% MC/DC nhưng bị dính bẫy ${sorted.length} ca! Hãy chọn cặp của A dùng chung được D1 hoặc D2 để rút về 4 ca.`
    };
  }
  return {
    passed: false,
    kind: 'danger',
    message: `Mới đạt ${report.mcdcPercent}% MC/DC (${report.coveredVarsCount}/3 biến có cặp độc lập). Cần phủ đủ cả A, B và C.`
  };
}

export interface RankedArenaEntry {
  submission: ArenaSubmission;
  rank: number | null;
}

export function sortArenaLeaderboard(submissions: ArenaSubmission[]): RankedArenaEntry[] {
  const sorted = [...submissions].sort((a, b) => {
    if (a.passed !== b.passed) {
      return a.passed ? -1 : 1;
    }
    if (a.elapsedSeconds !== b.elapsedSeconds) {
      return a.elapsedSeconds - b.elapsedSeconds;
    }
    return a.id.localeCompare(b.id);
  });

  let nextRank = 1;
  return sorted.map((submission) => ({
    submission,
    rank: submission.passed ? nextRank++ : null
  }));
}
