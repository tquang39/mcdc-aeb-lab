import React from 'react';
import { TopNav } from './components/TopNav';
import { LabStoreProvider, STAGES, useLabStore } from './state/labStore';
import { Stage1AebIntro } from './stages/Stage1AebIntro';
import { Stage2LogicCircuit } from './stages/Stage2LogicCircuit';
import { Stage3TruthCube } from './stages/Stage3TruthCube';
import { Stage4MutationHunt } from './stages/Stage4MutationHunt';
import { Stage5ClassArena } from './stages/Stage5ClassArena';
import { Stage6LimitsBoundary } from './stages/Stage6LimitsBoundary';

const LabWorkspace: React.FC = () => {
  const { activeStage, projectorWide } = useLabStore();
  const stageMeta = STAGES.find((s) => s.id === activeStage) ?? STAGES[0];

  const formulaText = activeStage === 5 ? 'F = A ∨ (B ∧ C)' : 'F = (A ∧ B) ∨ C';

  const renderStage = () => {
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
      <TopNav />
      <main className={`workspace-main${projectorWide ? ' is-wide' : ''}`}>
        <section className="stage-header">
          <div className="stage-heading-group">
            <h1 className="stage-title">
              Phần {stageMeta.roman}: {stageMeta.title}
            </h1>
            <p className="stage-desc">
              Phụ trách trình bày: <strong>{stageMeta.presenter}</strong> ({stageMeta.duration}), dùng phím tắt{' '}
              <span className="mono">1..6</span> để chuyển phần nhanh trên máy chiếu.
            </p>
          </div>
          <div className="stage-formula-badge">
            <span className="mono">{formulaText}</span>
          </div>
        </section>

        {renderStage()}
      </main>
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
