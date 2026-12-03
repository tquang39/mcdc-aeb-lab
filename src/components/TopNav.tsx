import React from 'react';
import {
  ArrowsOutSimple,
  ArrowsInSimple,
  Lock,
  QrCode,
  ShieldCheck,
  UserCircle
} from '@phosphor-icons/react';
import { STAGES, useLabStore } from '../state/labStore';

interface TopNavProps {
  onOpenQr: () => void;
  onOpenAdmin: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onOpenQr, onOpenAdmin }) => {
  const {
    activeStage,
    setActiveStage,
    projectorWide,
    toggleProjectorWide,
    isAdmin,
    isRealtimeEnabled,
    controlState,
    isStageUnlocked
  } = useLabStore();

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
            const unlocked = isStageUnlocked(stage.id);
            const isLive = isRealtimeEnabled && stage.id === controlState.currentLiveStage;

            return (
              <button
                key={stage.id}
                type="button"
                className={`stage-tab${isActive ? ' is-active' : ''}${!unlocked ? ' is-locked' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                disabled={!unlocked}
                onClick={() => setActiveStage(stage.id)}
                title={
                  unlocked
                    ? `Phím tắt ${stage.id}: ${stage.title} (${stage.presenter})`
                    : `Phần ${stage.roman} đang tạm khóa, chờ Admin mở`
                }
              >
                <span className="stage-tab-num">
                  {unlocked ? stage.roman : <Lock size={12} weight="bold" />}
                </span>
                <span className="stage-tab-meta">
                  <span className="stage-tab-label">{stage.shortTitle}</span>
                  <span className="stage-tab-presenter">
                    {isLive ? 'Đang chiếu' : stage.presenter}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-compact"
            onClick={onOpenQr}
            title="Hiển thị mã QR để lớp học tham gia"
          >
            <QrCode size={17} />
            <span>Mã QR</span>
          </button>

          {!isAdmin && (
            <button
              type="button"
              className="btn btn-compact"
              onClick={onOpenAdmin}
              title="Đăng nhập quyền điều phối (Admin)"
            >
              <UserCircle size={17} />
              <span>Quản trị</span>
            </button>
          )}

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
