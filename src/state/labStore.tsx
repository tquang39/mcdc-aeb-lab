import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ArenaSubmission } from '../engine/types';
import {
  advanceToNextStage,
  canAccessStage,
  resetSessionControl,
  toggleStageLock,
  unlockAllStages,
  type ArenaChallengeMode,
  type PresentationControlState,
  type StageId
} from './controlLogic';

export type { ArenaChallengeMode, StageId };
import { getSyncAdapter } from './firebaseSyncAdapter';
import type { ConnectionStatus } from './syncAdapter';

export interface StageMeta {
  id: StageId;
  roman: string;
  title: string;
  shortTitle: string;
  presenter: string;
  duration: string;
}

export const STAGES: StageMeta[] = [
  {
    id: 1,
    roman: 'I',
    title: 'Đặt vấn đề & Mô hình hóa AEB',
    shortTitle: 'Đặt vấn đề',
    presenter: 'Lương Quang Tùng',
    duration: '05 phút'
  },
  {
    id: 2,
    roman: 'II',
    title: 'Cơ sở logic & Mạch che lấp',
    shortTitle: 'Cơ sở logic',
    presenter: 'Vũ Nhân Tông',
    duration: '12 phút'
  },
  {
    id: 3,
    roman: 'III',
    title: 'Bảng chân trị & Khối 3D',
    shortTitle: 'Giải bài toán',
    presenter: 'Trần Mạnh Toàn',
    duration: '18 phút'
  },
  {
    id: 4,
    roman: 'IV',
    title: 'Đối chứng DC vs MC/DC & Săn Bug',
    shortTitle: 'Săn Bug DC',
    presenter: 'Nguyễn Hải Lộc',
    duration: '12 phút'
  },
  {
    id: 5,
    roman: 'V',
    title: 'Đấu trường Lớp học (Cổng an ninh)',
    shortTitle: 'Hoạt động lớp',
    presenter: 'Trần Quang Vũ',
    duration: '08 phút'
  },
  {
    id: 6,
    roman: 'VI',
    title: 'Giới hạn biên & Biến lặp',
    shortTitle: 'Giới hạn biên',
    presenter: 'Nguyễn Viết Gia Huy',
    duration: '05 phút'
  }
];

interface LabContextValue {
  activeStage: StageId;
  setActiveStage: (stage: StageId) => void;
  projectorWide: boolean;
  toggleProjectorWide: () => void;

  isRealtimeEnabled: boolean;
  connectionStatus: ConnectionStatus;
  controlState: PresentationControlState;
  isAdmin: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;

  isStageUnlocked: (stage: StageId) => boolean;
  liveToast: string | null;
  dismissToast: () => void;

  advanceNextStage: () => Promise<void>;
  toggleStageUnlock: (stage: StageId) => Promise<void>;
  setLiveStageOnly: (stage: StageId) => Promise<void>;
  toggleAutoFollow: () => Promise<void>;
  unlockAll: () => Promise<void>;
  resetSession: () => Promise<void>;
  startArenaCountdown: (durationSec: number) => Promise<void>;
  stopArenaCountdown: () => Promise<void>;
  setArenaRevealed: (revealed: boolean) => Promise<void>;
  setArenaMode: (mode: ArenaChallengeMode) => Promise<void>;

  signInAdmin: (email: string, password: string) => Promise<boolean>;
  signOutAdmin: () => Promise<void>;

  submissions: ArenaSubmission[];
  addSubmission: (entry: Omit<ArenaSubmission, 'id' | 'createdAt'>) => Promise<void>;
  clearSubmissions: () => Promise<void>;
}

const LabContext = createContext<LabContextValue | null>(null);

export const LabStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const adapter = useMemo(() => getSyncAdapter(), []);

  const [controlState, setControlState] = useState<PresentationControlState>(() =>
    adapter.getInitialControl()
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(() =>
    adapter.isRealtimeEnabled ? 'reconnecting' : 'local'
  );
  const [activeStage, setActiveStageState] = useState<StageId>(() => adapter.getInitialStage());
  const [projectorWide, setProjectorWide] = useState(false);
  const [submissions, setSubmissions] = useState<ArenaSubmission[]>(() =>
    adapter.getInitialSubmissions()
  );
  const [liveToast, setLiveToast] = useState<string | null>(null);

  const prevLiveStageRef = useRef<StageId>(controlState.currentLiveStage);
  const isAdminRef = useRef<boolean>(isAdmin);
  isAdminRef.current = isAdmin;

  const showToast = useCallback((message: string) => {
    setLiveToast(message);
  }, []);

  useEffect(() => {
    if (!liveToast) return;
    const timer = window.setTimeout(() => setLiveToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [liveToast]);

  const setActiveStage = useCallback(
    (stage: StageId) => {
      if (!canAccessStage(stage, controlState, isAdminRef.current)) {
        const meta = STAGES.find((s) => s.id === stage);
        showToast(`Phần ${meta?.roman ?? stage} đang tạm khóa, chờ người thuyết trình mở.`);
        return;
      }
      setActiveStageState(stage);
      adapter.setActiveStage(stage);
    },
    [adapter, controlState, showToast]
  );

  useEffect(() => {
    const unsubAuth = adapter.subscribeAuth((nextAdmin) => {
      setIsAdmin(nextAdmin);
    });
    const unsubConn = adapter.subscribeConnection((status) => {
      setConnectionStatus(status);
    });
    const unsubSubs = adapter.subscribeSubmissions((items) => {
      setSubmissions(items);
    });
    const unsubStage = adapter.subscribeStage((hashStage) => {
      setActiveStageState(hashStage);
    });
    const unsubControl = adapter.subscribeControl((nextControl) => {
      setControlState(nextControl);

      const liveChanged = prevLiveStageRef.current !== nextControl.currentLiveStage;
      prevLiveStageRef.current = nextControl.currentLiveStage;

      if (adapter.isRealtimeEnabled && nextControl.autoFollow && liveChanged) {
        setActiveStageState(nextControl.currentLiveStage);
        adapter.setActiveStage(nextControl.currentLiveStage);
        const liveMeta = STAGES.find((s) => s.id === nextControl.currentLiveStage);
        if (liveMeta && !isAdminRef.current) {
          showToast(`Đã mở khóa Phần ${liveMeta.roman}: ${liveMeta.title}`);
        }
      }

      setActiveStageState((curr) => {
        if (!canAccessStage(curr, nextControl, isAdminRef.current)) {
          adapter.setActiveStage(nextControl.currentLiveStage);
          return nextControl.currentLiveStage;
        }
        return curr;
      });
    });

    return () => {
      unsubAuth();
      unsubConn();
      unsubSubs();
      unsubStage();
      unsubControl();
    };
  }, [adapter, showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.key >= '1' && e.key <= '6') {
        setActiveStage(Number(e.key) as StageId);
      } else if (e.key === 'f' || e.key === 'F') {
        setProjectorWide((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setActiveStage]);

  const applyControl = useCallback(
    async (next: PresentationControlState) => {
      setControlState(next);
      await adapter.updateControl(next);
    },
    [adapter]
  );

  const advanceNextStage = async () => {
    const next = advanceToNextStage(controlState);
    await applyControl(next);
    setActiveStageState(next.currentLiveStage);
    adapter.setActiveStage(next.currentLiveStage);
  };

  const toggleStageUnlock = async (stage: StageId) => {
    const next = toggleStageLock(controlState, stage);
    await applyControl(next);
  };

  const setLiveStageOnly = async (stage: StageId) => {
    const nextUnlocked = controlState.unlockedStages.includes(stage)
      ? controlState.unlockedStages
      : ([...controlState.unlockedStages, stage].sort((a, b) => a - b) as StageId[]);
    const next: PresentationControlState = {
      ...controlState,
      unlockedStages: nextUnlocked,
      currentLiveStage: stage,
      updatedAt: Date.now()
    };
    await applyControl(next);
    setActiveStageState(stage);
    adapter.setActiveStage(stage);
  };

  const toggleAutoFollow = async () => {
    await applyControl({
      ...controlState,
      autoFollow: !controlState.autoFollow,
      updatedAt: Date.now()
    });
  };

  const unlockAll = async () => {
    await applyControl(unlockAllStages(controlState));
    showToast('Đã mở khóa tự do cả 6 phần cho lớp học.');
  };

  const resetSession = async () => {
    const next = resetSessionControl();
    await applyControl(next);
    setActiveStageState(1);
    adapter.setActiveStage(1);
    showToast('Đã đặt lại phiên trình bày về Phần I.');
  };

  const startArenaCountdown = async (durationSec: number) => {
    await applyControl({
      ...controlState,
      arenaOpen: true,
      arenaEndsAt: Date.now() + durationSec * 1000,
      arenaRevealed: false,
      updatedAt: Date.now()
    });
  };

  const stopArenaCountdown = async () => {
    await applyControl({
      ...controlState,
      arenaOpen: false,
      arenaEndsAt: null,
      updatedAt: Date.now()
    });
  };

  const setArenaRevealed = async (revealed: boolean) => {
    await applyControl({
      ...controlState,
      arenaRevealed: revealed,
      arenaOpen: revealed ? false : controlState.arenaOpen,
      updatedAt: Date.now()
    });
  };

  const setArenaMode = async (mode: ArenaChallengeMode) => {
    await applyControl({
      ...controlState,
      arenaMode: mode,
      arenaRevealed: false,
      updatedAt: Date.now()
    });
  };

  const signInAdmin = async (email: string, password: string): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await adapter.signInAdmin(email, password);
      setIsAdmin(true);
      return true;
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.';
      setAuthError(msg);
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const signOutAdmin = async () => {
    await adapter.signOutAdmin();
    setIsAdmin(false);
  };

  const addSubmission = async (entry: Omit<ArenaSubmission, 'id' | 'createdAt'>) => {
    const nextItem: ArenaSubmission = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };
    await adapter.pushSubmission(nextItem);
  };

  const clearSubmissions = async () => {
    await adapter.clearSubmissions();
  };

  const isStageUnlocked = useCallback(
    (stage: StageId) => canAccessStage(stage, controlState, isAdmin),
    [controlState, isAdmin]
  );

  return (
    <LabContext.Provider
      value={{
        activeStage,
        setActiveStage,
        projectorWide,
        toggleProjectorWide: () => setProjectorWide((prev) => !prev),
        isRealtimeEnabled: adapter.isRealtimeEnabled,
        connectionStatus,
        controlState,
        isAdmin,
        authLoading,
        authError,
        clearAuthError: () => setAuthError(null),
        isStageUnlocked,
        liveToast,
        dismissToast: () => setLiveToast(null),
        advanceNextStage,
        toggleStageUnlock,
        setLiveStageOnly,
        toggleAutoFollow,
        unlockAll,
        resetSession,
        startArenaCountdown,
        stopArenaCountdown,
        setArenaRevealed,
        setArenaMode,
        signInAdmin,
        signOutAdmin,
        submissions,
        addSubmission,
        clearSubmissions
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export function useLabStore(): LabContextValue {
  const ctx = useContext(LabContext);
  if (!ctx) {
    throw new Error('useLabStore must be used inside LabStoreProvider');
  }
  return ctx;
}
