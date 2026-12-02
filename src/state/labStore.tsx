import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ArenaSubmission } from '../engine/types';
import { defaultSyncAdapter, type StageId } from './syncAdapter';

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
  submissions: ArenaSubmission[];
  addSubmission: (entry: Omit<ArenaSubmission, 'id' | 'createdAt'>) => void;
  clearSubmissions: () => void;
}

const LabContext = createContext<LabContextValue | null>(null);

export const LabStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeStage, setActiveStageState] = useState<StageId>(() =>
    defaultSyncAdapter.getInitialStage()
  );
  const [projectorWide, setProjectorWide] = useState(false);
  const [submissions, setSubmissions] = useState<ArenaSubmission[]>(() =>
    defaultSyncAdapter.getSubmissions()
  );

  const setActiveStage = (stage: StageId) => {
    setActiveStageState(stage);
    defaultSyncAdapter.setActiveStage(stage);
  };

  useEffect(() => {
    return defaultSyncAdapter.subscribeStage((stage) => {
      setActiveStageState(stage);
    });
  }, []);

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
  }, []);

  const addSubmission = (entry: Omit<ArenaSubmission, 'id' | 'createdAt'>) => {
    const nextItem: ArenaSubmission = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };
    setSubmissions((prev) => {
      const next = [nextItem, ...prev];
      defaultSyncAdapter.saveSubmissions(next);
      return next;
    });
  };

  const clearSubmissions = () => {
    setSubmissions([]);
    defaultSyncAdapter.saveSubmissions([]);
  };

  return (
    <LabContext.Provider
      value={{
        activeStage,
        setActiveStage,
        projectorWide,
        toggleProjectorWide: () => setProjectorWide((prev) => !prev),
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
