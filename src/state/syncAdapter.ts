import type { ArenaSubmission } from '../engine/types';

export type StageId = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * SyncAdapter decouples UI/store from transport so upgrading from Cách B (local)
 * to Cách A (realtime classroom sync via Firebase/Supabase) only swaps this adapter.
 */
export interface SyncAdapter {
  getInitialStage(): StageId;
  setActiveStage(stage: StageId): void;
  subscribeStage(callback: (stage: StageId) => void): () => void;
  getSubmissions(): ArenaSubmission[];
  saveSubmissions(items: ArenaSubmission[]): void;
}

const SUBMISSIONS_KEY = 'mcdc_aeb_lab_arena_submissions_v1';

function parseStageFromHash(): StageId {
  if (typeof window === 'undefined') return 1;
  const match = window.location.hash.match(/stage=([1-6])/);
  if (!match) return 1;
  return Number(match[1]) as StageId;
}

export class LocalSyncAdapter implements SyncAdapter {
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

  getSubmissions(): ArenaSubmission[] {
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

  saveSubmissions(items: ArenaSubmission[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in private browsing mode
    }
  }
}

export const defaultSyncAdapter: SyncAdapter = new LocalSyncAdapter();
