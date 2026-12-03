import type { ArenaSubmission } from '../engine/types';
import {
  LOCAL_DEFAULT_CONTROL,
  sanitizeControlState,
  type PresentationControlState,
  type StageId
} from './controlLogic';

export type { StageId, PresentationControlState };

export type ConnectionStatus = 'local' | 'online' | 'reconnecting';

export interface SyncAdapter {
  readonly isRealtimeEnabled: boolean;
  getInitialStage(): StageId;
  setActiveStage(stage: StageId): void;
  subscribeStage(callback: (stage: StageId) => void): () => void;

  getInitialControl(): PresentationControlState;
  subscribeControl(callback: (control: PresentationControlState) => void): () => void;
  updateControl(next: PresentationControlState): Promise<void>;

  getInitialSubmissions(): ArenaSubmission[];
  subscribeSubmissions(callback: (items: ArenaSubmission[]) => void): () => void;
  pushSubmission(item: ArenaSubmission): Promise<void>;
  clearSubmissions(): Promise<void>;

  subscribeAuth(callback: (isAdmin: boolean) => void): () => void;
  signInAdmin(email: string, password: string): Promise<void>;
  signOutAdmin(): Promise<void>;

  subscribeConnection(callback: (status: ConnectionStatus) => void): () => void;
}

const SUBMISSIONS_KEY = 'mcdc_aeb_lab_arena_submissions_v1';
const LOCAL_CONTROL_KEY = 'mcdc_aeb_lab_local_control_v1';

export function parseStageFromHash(): StageId {
  if (typeof window === 'undefined') return 1;
  const match = window.location.hash.match(/stage=([1-6])/);
  if (!match) return 1;
  return Number(match[1]) as StageId;
}

export class LocalSyncAdapter implements SyncAdapter {
  readonly isRealtimeEnabled = false;
  private controlListeners = new Set<(control: PresentationControlState) => void>();
  private submissionListeners = new Set<(items: ArenaSubmission[]) => void>();

  getInitialStage(): StageId {
    return parseStageFromHash();
  }

  setActiveStage(stage: StageId): void {
    if (typeof window === 'undefined') return;
    const nextHash = `#stage=${stage}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }

  subscribeStage(callback: (stage: StageId) => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const onHashChange = () => callback(parseStageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }

  getInitialControl(): PresentationControlState {
    if (typeof window === 'undefined') return LOCAL_DEFAULT_CONTROL;
    try {
      const raw = window.localStorage.getItem(LOCAL_CONTROL_KEY);
      if (!raw) return LOCAL_DEFAULT_CONTROL;
      return sanitizeControlState(JSON.parse(raw), LOCAL_DEFAULT_CONTROL);
    } catch {
      return LOCAL_DEFAULT_CONTROL;
    }
  }

  subscribeControl(callback: (control: PresentationControlState) => void): () => void {
    this.controlListeners.add(callback);
    callback(this.getInitialControl());
    return () => {
      this.controlListeners.delete(callback);
    };
  }

  async updateControl(next: PresentationControlState): Promise<void> {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LOCAL_CONTROL_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
    }
    this.controlListeners.forEach((cb) => cb(next));
  }

  getInitialSubmissions(): ArenaSubmission[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(SUBMISSIONS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  subscribeSubmissions(callback: (items: ArenaSubmission[]) => void): () => void {
    this.submissionListeners.add(callback);
    callback(this.getInitialSubmissions());
    return () => {
      this.submissionListeners.delete(callback);
    };
  }

  async pushSubmission(item: ArenaSubmission): Promise<void> {
    const next = [item, ...this.getInitialSubmissions()];
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
    }
    this.submissionListeners.forEach((cb) => cb(next));
  }

  async clearSubmissions(): Promise<void> {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify([]));
      } catch {
        // Ignore storage quota errors
      }
    }
    this.submissionListeners.forEach((cb) => cb([]));
  }

  subscribeAuth(callback: (isAdmin: boolean) => void): () => void {
    callback(false);
    return () => {};
  }

  async signInAdmin(): Promise<void> {
    throw new Error(
      'Ứng dụng đang chạy chế độ Local offline (chưa cấu hình biến môi trường Firebase).'
    );
  }

  async signOutAdmin(): Promise<void> {
    // No-op in local mode
  }

  subscribeConnection(callback: (status: ConnectionStatus) => void): () => void {
    callback('local');
    return () => {};
  }
}
