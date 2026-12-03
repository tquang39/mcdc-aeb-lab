import React from 'react';
import { Lock, ArrowLeft } from '@phosphor-icons/react';
import { STAGES, useLabStore, type StageId } from '../state/labStore';

interface LockedStageNoticeProps {
  requestedStage: StageId;
}

export const LockedStageNotice: React.FC<LockedStageNoticeProps> = ({ requestedStage }) => {
  const { controlState, setActiveStage } = useLabStore();
  const requestedMeta = STAGES.find((s) => s.id === requestedStage);
  const liveMeta = STAGES.find((s) => s.id === controlState.currentLiveStage);

  return (
    <section className="panel" style={{ alignItems: 'center', textAlign: 'center', padding: 'var(--space-8)' }}>
      <div className="brand-icon" style={{ width: '48px', height: '48px' }}>
        <Lock size={24} weight="bold" />
      </div>
      <h2 className="panel-title" style={{ fontSize: '1.15rem' }}>
        Phần {requestedMeta?.roman ?? requestedStage}: {requestedMeta?.title} hiện đang tạm khóa
      </h2>
      <p style={{ maxWidth: '58ch', color: 'var(--ink-secondary)' }}>
        Nội dung này sẽ được người điều phối mở khóa theo đúng tiến độ khi đến lượt trình bày trên lớp. Hiện tại lớp đang ở{' '}
        <strong>
          Phần {liveMeta?.roman ?? controlState.currentLiveStage}: {liveMeta?.title}
        </strong>
        .
      </p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => setActiveStage(controlState.currentLiveStage)}
      >
        <ArrowLeft size={16} weight="bold" />
        <span>Quay lại Phần {liveMeta?.roman ?? controlState.currentLiveStage}</span>
      </button>
    </section>
  );
};
