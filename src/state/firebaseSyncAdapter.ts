import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Auth
} from 'firebase/auth';
import { getDatabase, onValue, ref, remove, set, type Database } from 'firebase/database';
import type { ArenaSubmission } from '../engine/types';
import {
  REALTIME_DEFAULT_CONTROL,
  sanitizeControlState,
  type PresentationControlState,
  type StageId
} from './controlLogic';
import {
  LocalSyncAdapter,
  parseStageFromHash,
  type ConnectionStatus,
  type SyncAdapter
} from './syncAdapter';

export function hasFirebaseConfig(): boolean {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const dbUrl = import.meta.env.VITE_FIREBASE_DATABASE_URL;
  return Boolean(apiKey && apiKey.trim() && dbUrl && dbUrl.trim());
}

export class FirebaseSyncAdapter implements SyncAdapter {
  readonly isRealtimeEnabled = true;
  private readonly app: FirebaseApp;
  private readonly auth: Auth;
  private readonly db: Database;

  constructor() {
    const firebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    };
    this.app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    this.auth = getAuth(this.app);
    this.db = getDatabase(this.app);
  }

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
    return REALTIME_DEFAULT_CONTROL;
  }

  subscribeControl(callback: (control: PresentationControlState) => void): () => void {
    const controlRef = ref(this.db, 'session/control');
    return onValue(
      controlRef,
      (snapshot) => {
        const val = snapshot.val();
        callback(sanitizeControlState(val, REALTIME_DEFAULT_CONTROL));
      },
      () => {
        callback(REALTIME_DEFAULT_CONTROL);
      }
    );
  }

  async updateControl(next: PresentationControlState): Promise<void> {
    const controlRef = ref(this.db, 'session/control');
    await set(controlRef, {
      ...next,
      updatedAt: Date.now()
    });
  }

  getInitialSubmissions(): ArenaSubmission[] {
    return [];
  }

  subscribeSubmissions(callback: (items: ArenaSubmission[]) => void): () => void {
    const subRef = ref(this.db, 'session/submissions');
    return onValue(subRef, (snapshot) => {
      const raw = snapshot.val() as Record<string, ArenaSubmission> | null;
      if (!raw || typeof raw !== 'object') {
        callback([]);
        return;
      }
      const list = Object.values(raw).sort((a, b) => b.id.localeCompare(a.id));
      callback(list);
    });
  }

  async pushSubmission(item: ArenaSubmission): Promise<void> {
    const itemRef = ref(this.db, `session/submissions/${item.id}`);
    await set(itemRef, item);
  }

  async clearSubmissions(): Promise<void> {
    const subRef = ref(this.db, 'session/submissions');
    await remove(subRef);
  }

  subscribeAuth(callback: (isAdmin: boolean) => void): () => void {
    return onAuthStateChanged(this.auth, (user) => {
      callback(Boolean(user));
    });
  }

  async signInAdmin(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.auth, email.trim(), password);
  }

  async signOutAdmin(): Promise<void> {
    await signOut(this.auth);
  }

  subscribeConnection(callback: (status: ConnectionStatus) => void): () => void {
    const connRef = ref(this.db, '.info/connected');
    return onValue(connRef, (snapshot) => {
      callback(snapshot.val() === true ? 'online' : 'reconnecting');
    });
  }
}

let cachedAdapter: SyncAdapter | null = null;

export function getSyncAdapter(): SyncAdapter {
  if (!cachedAdapter) {
    cachedAdapter = hasFirebaseConfig() ? new FirebaseSyncAdapter() : new LocalSyncAdapter();
  }
  return cachedAdapter;
}
