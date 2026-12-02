import React from 'react';
import { ArrowsOutSimple, ArrowsInSimple, ShieldCheck } from '@phosphor-icons/react';
import { STAGES, useLabStore } from '../state/labStore';

export const TopNav: React.FC = () => {
  const { activeStage, setActiveStage, projectorWide, toggleProjectorWide } = useLabStore();

  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <div className="brand-mark">
          <div className="brand-icon" aria-hidden="true">
            <ShieldCheck size={22} weight="bold" />
          </div>
          <div>
            <div className="brand-title">Phòng thí nghiệm MC/DC</div>
            <div className="brand-subtitle">Chủ đề 04, Logic Ứng Dụng HUS</div>
          </div>
        </div>

        <nav className="stage-tabs" aria-label="Điều hướng 6 phần thuyết trình">
          {STAGES.map((stage) => {
            const isActive = stage.id === activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                className={`stage-tab${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveStage(stage.id)}
                title={`Phím tắt ${stage.id}: ${stage.title} (${stage.presenter})`}
              >
                <span className="stage-tab-num">{stage.roman}</span>
                <span className="stage-tab-meta">
                  <span className="stage-tab-label">{stage.shortTitle}</span>
                  <span className="stage-tab-presenter">{stage.presenter}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-compact"
            onClick={toggleProjectorWide}
            aria-pressed={projectorWide}
            title="Phím tắt F: Mở rộng vùng hiển thị cho máy chiếu"
          >
            {projectorWide ? <ArrowsInSimple size={18} /> : <ArrowsOutSimple size={18} />}
            <span>{projectorWide ? 'Thu gọn' : 'Mở rộng'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
