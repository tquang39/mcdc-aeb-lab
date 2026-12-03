export type StageId = 1 | 2 | 3 | 4 | 5 | 6;

export interface PresentationControlState {
  unlockedStages: StageId[];
  currentLiveStage: StageId;
  autoFollow: boolean;
  arenaOpen: boolean;
  arenaEndsAt: number | null;
  updatedAt: number;
}

export const ALL_STAGES: StageId[] = [1, 2, 3, 4, 5, 6];

export const LOCAL_DEFAULT_CONTROL: PresentationControlState = {
  unlockedStages: [1, 2, 3, 4, 5, 6],
  currentLiveStage: 1,
  autoFollow: false,
  arenaOpen: true,
  arenaEndsAt: null,
  updatedAt: 0
};

export const REALTIME_DEFAULT_CONTROL: PresentationControlState = {
  unlockedStages: [1],
  currentLiveStage: 1,
  autoFollow: true,
  arenaOpen: false,
  arenaEndsAt: null,
  updatedAt: 0
};

function isValidStageId(value: unknown): value is StageId {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 6;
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
    updatedAt: Date.now()
  };
}
