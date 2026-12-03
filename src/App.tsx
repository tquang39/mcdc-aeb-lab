import React, { useEffect, useState } from 'react';
import { X } from '@phosphor-icons/react';
import { AdminControlBar } from './components/AdminControlBar';
import { AdminLoginModal } from './components/AdminLoginModal';
import { LockedStageNotice } from './components/LockedStageNotice';
import { QrShareModal } from './components/QrShareModal';
import { TopNav } from './components/TopNav';
import { LabStoreProvider, STAGES, useLabStore } from './state/labStore';
import { Stage1AebIntro } from './stages/Stage1AebIntro';
import { Stage2LogicCircuit } from './stages/Stage2LogicCircuit';
import { Stage3TruthCube } from './stages/Stage3TruthCube';
import { Stage4MutationHunt } from './stages/Stage4MutationHunt';
import { Stage5ClassArena } from './stages/Stage5ClassArena';
import { Stage6LimitsBoundary } from './stages/Stage6LimitsBoundary';

const LabWorkspace: React.FC = () => {
  const {
    activeStage,
    projectorWide,
    isAdmin,
    isStageUnlocked,
    liveToast,
    dismissToast
  } = useLabStore();

  const [qrOpen, setQrOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1' && !isAdmin) {
      setAdminLoginOpen(true);
    }
  }, [isAdmin]);

  const stageMeta = STAGES.find((s) => s.id === activeStage) ?? STAGES[0];
  const formulaText = activeStage === 5 ? 'F = A ∨ (B ∧ C)' : 'F = (A ∧ B) ∨ C';
  const unlocked = isStageUnlocked(activeStage);

  const renderStage = () => {
    if (!unlocked) {
      return <LockedStageNotice requestedStage={activeStage} />;
    }
    switch (activeStage) {
      case 1:
        return <Stage1AebIntro />;
      case 2:
        return <Stage2LogicCircuit />;
      case 3:
        return <Stage3TruthCube />;
      case 4:
        return <Stage4MutationHunt />;
      case 5:
        return <Stage5ClassArena />;
      case 6:
        return <Stage6LimitsBoundary />;
    }
  };

  return (
    <div className="app-shell">
      <TopNav onOpenQr={() => setQrOpen(true)} onOpenAdmin={() => setAdminLoginOpen(true)} />
      <AdminControlBar />

      <main className={`workspace-main${projectorWide ? ' is-wide' : ''}`}>
        <section className="stage-header">
          <div className="stage-heading-group">
            <h1 className="stage-title">
              Phần {stageMeta.roman}: {stageMeta.title}
            </h1>
          </div>
          <div className="stage-formula-badge">
            <span className="mono">{formulaText}</span>
          </div>
        </section>

        {renderStage()}
      </main>

      <QrShareModal open={qrOpen} onClose={() => setQrOpen(false)} />
      <AdminLoginModal open={adminLoginOpen} onClose={() => setAdminLoginOpen(false)} />

      {liveToast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>{liveToast}</span>
          <button
            type="button"
            className="btn btn-compact"
            onClick={dismissToast}
            aria-label="Đóng thông báo"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <LabStoreProvider>
      <LabWorkspace />
    </LabStoreProvider>
  );
};

export default App;
