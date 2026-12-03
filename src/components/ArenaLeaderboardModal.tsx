import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { CheckCircle, Medal, Trophy, X, XCircle } from '@phosphor-icons/react';
import type { ArenaSubmission } from '../engine/types';
import { sortArenaLeaderboard } from '../state/controlLogic';

gsap.registerPlugin(useGSAP);

interface ArenaLeaderboardModalProps {
  open: boolean;
  onClose: () => void;
  submissions: ArenaSubmission[];
  officialTitle: string;
  officialExplanation: string;
}

export const ArenaLeaderboardModal: React.FC<ArenaLeaderboardModalProps> = ({
  open,
  onClose,
  submissions,
  officialTitle,
  officialExplanation
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  const rankedList = useMemo(() => sortArenaLeaderboard(submissions), [submissions]);
  const topWinners = useMemo(
    () => rankedList.filter((item) => item.submission.passed).slice(0, 3),
    [rankedList]
  );
  const correctCount = useMemo(
    () => rankedList.filter((item) => item.submission.passed).length,
    [rankedList]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useGSAP(
    () => {
      if (!open || !dialogRef.current) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          dialogRef.current,
          { scale: 0.95, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.24, ease: 'power2.out' }
        );
      });
    },
    { dependencies: [open] }
  );

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arena-leaderboard-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="modal-dialog modal-dialog-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-header">
          <h2 id="arena-leaderboard-title" className="panel-title">
            <Trophy size={22} weight="bold" />
            <span>Bảng xếp hạng Đấu trường Phần V</span>
          </h2>
          <div className="control-row">
            <span className="status-pill is-brand">
              {correctCount} / {rankedList.length} bạn trả lời đúng
            </span>
            <button type="button" className="btn btn-compact" onClick={onClose} aria-label="Đóng bảng xếp hạng">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="callout is-safe" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle size={18} weight="fill" />
            <span>{officialTitle}</span>
          </strong>
          <span>{officialExplanation}</span>
        </div>

        {topWinners.length > 0 ? (
          <div className="grid-3">
            {topWinners.map(({ submission, rank }) => (
              <div
                key={submission.id}
                className={`callout ${rank === 1 ? 'is-safe' : 'is-brand'}`}
                style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}
              >
                <div className="control-row" style={{ justifyContent: 'space-between' }}>
                  <span className="status-pill is-safe">
                    <Medal size={14} weight="fill" /> Hạng {rank}
                  </span>
                  <span className="mono" style={{ fontWeight: 700 }}>
                    {submission.elapsedSeconds}s
                  </span>
                </div>
                <strong style={{ fontSize: '1rem' }}>{submission.studentName}</strong>
                <span className="mono" style={{ fontSize: '0.82rem' }}>
                  Đáp án: {submission.note || 'Chưa chọn'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="callout is-warn">
            {rankedList.length === 0
              ? 'Chưa có lượt nộp bài nào ở vòng thi này.'
              : 'Chưa có thí sinh nào chọn đúng đáp án chuẩn ở vòng thi này.'}
          </div>
        )}

        {rankedList.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="truth-table">
              <thead>
                <tr>
                  <th>Hạng</th>
                  <th>Sinh viên</th>
                  <th>Đáp án</th>
                  <th>Thời gian</th>
                  <th>Kết quả</th>
                </tr>
              </thead>
              <tbody>
                {rankedList.map(({ submission, rank }) => (
                  <tr key={submission.id} className={submission.passed ? 'is-safe' : 'is-danger'}>
                    <td className="mono">
                      <strong>{rank ? `#${rank}` : 'Chưa đúng'}</strong>
                    </td>
                    <td>
                      <strong>{submission.studentName}</strong>
                    </td>
                    <td className="mono">{submission.note || 'Chưa chọn'}</td>
                    <td className="mono">{submission.elapsedSeconds}s</td>
                    <td>
                      {submission.passed ? (
                        <span className="status-pill is-safe">
                          <CheckCircle size={14} weight="fill" /> Đúng
                        </span>
                      ) : (
                        <span className="status-pill is-danger">
                          <XCircle size={14} weight="fill" /> Chưa đúng
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="control-row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Đóng bảng xếp hạng
          </button>
        </div>
      </div>
    </div>
  );
};
