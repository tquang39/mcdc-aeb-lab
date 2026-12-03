import React from 'react';
import {
  ArrowRight,
  ArrowCounterClockwise,
  Broadcast,
  Lock,
  LockOpen,
  SignOut,
  WifiHigh,
  WifiSlash
} from '@phosphor-icons/react';
import { STAGES, useLabStore } from '../state/labStore';

export const AdminControlBar: React.FC = () => {
  const {
    isAdmin,
    isRealtimeEnabled,
    connectionStatus,
    controlState,
    advanceNextStage,
    toggleStageUnlock,
    toggleAutoFollow,
    unlockAll,
    resetSession,
    signOutAdmin
  } = useLabStore();

  if (!isAdmin) return null;

  const currentMeta = STAGES.find((s) => s.id === controlState.currentLiveStage);
  const allUnlocked = controlState.unlockedStages.length === STAGES.length;

  return (
    <section className="admin-bar" aria-label="Bảng điều khiển Admin mở khóa theo thời gian thực">
      <div className="admin-bar-inner">
        <div className="control-row">
          <span className="status-pill is-brand">
            <Broadcast size={16} weight="bold" />
            <span>Admin đang chiếu Phần {currentMeta?.roman ?? controlState.currentLiveStage}</span>
          </span>

          {isRealtimeEnabled && (
            <span className={`status-pill ${connectionStatus === 'online' ? 'is-safe' : 'is-warn'}`}>
              {connectionStatus === 'online' ? <WifiHigh size={15} /> : <WifiSlash size={15} />}
              <span>{connectionStatus === 'online' ? 'Đồng bộ trực tiếp' : 'Đang kết nối lại'}</span>
            </span>
          )}

          <button
            type="button"
            className="btn btn-compact btn-primary"
            onClick={() => void advanceNextStage()}
            disabled={controlState.currentLiveStage === 6 && allUnlocked}
          >
            <span>Mở phần kế tiếp &amp; Dẫn lớp</span>
            <ArrowRight size={16} weight="bold" />
          </button>
        </div>

        <div className="control-row">
          {STAGES.map((stage) => {
            const isOpen = controlState.unlockedStages.includes(stage.id);
            const isOnlyOne = isOpen && controlState.unlockedStages.length === 1;
            return (
              <button
                key={stage.id}
                type="button"
                className={`btn btn-compact ${isOpen ? 'btn-safe' : ''}`}
                disabled={isOnlyOne}
                onClick={() => void toggleStageUnlock(stage.id)}
                title={isOpen ? `Nhấn để khóa Phần ${stage.roman}` : `Nhấn để mở khóa Phần ${stage.roman}`}
              >
                {isOpen ? <LockOpen size={14} weight="bold" /> : <Lock size={14} weight="bold" />}
                <span className="mono">{stage.roman}</span>
              </button>
            );
          })}
        </div>

        <div className="control-row">
          <button
            type="button"
            className={`btn btn-compact ${controlState.autoFollow ? 'btn-primary' : ''}`}
            aria-pressed={controlState.autoFollow}
            onClick={() => void toggleAutoFollow()}
            title="Khi bật, điện thoại cả lớp tự động chuyển sang phần mới mở"
          >
            <span>Tự động dẫn lớp: {controlState.autoFollow ? 'Bật' : 'Tắt'}</span>
          </button>

          <button
            type="button"
            className="btn btn-compact"
            onClick={() => void unlockAll()}
            disabled={allUnlocked}
          >
            <LockOpen size={15} />
            <span>Mở tất cả</span>
          </button>

          <button
            type="button"
            className="btn btn-compact"
            onClick={() => void resetSession()}
          >
            <ArrowCounterClockwise size={15} />
            <span>Reset về Phần I</span>
          </button>

          <button
            type="button"
            className="btn btn-compact btn-danger"
            onClick={() => void signOutAdmin()}
          >
            <SignOut size={15} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>
    </section>
  );
};
