import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Timer,
  Play,
  Pause,
  ArrowCounterClockwise,
  DoorOpen,
  LockKey,
  Trophy,
  CheckCircle,
  Warning,
  Eye,
  EyeSlash,
  Medal
} from '@phosphor-icons/react';
import { ArenaLeaderboardModal } from '../components/ArenaLeaderboardModal';
import { generateTruthTable } from '../engine/mcdcEngine';
import { GATE_SCENARIO } from '../engine/scenarios';
import type { Bit, RowId } from '../engine/types';
import {
  evaluateArenaAnswer,
  sortArenaLeaderboard,
  type ArenaChallengeMode,
  type ArenaEvalResult
} from '../state/controlLogic';
import { useLabStore } from '../state/labStore';

gsap.registerPlugin(useGSAP);

const CHALLENGE_META: Record<
  ArenaChallengeMode,
  { buttonLabel: string; officialRows: RowId[]; officialTitle: string; explanation: string }
> = {
  pair_b: {
    buttonLabel: 'Câu 1: Tìm cặp độc lập cho biến B (Khuôn mặt AI)',
    officialRows: ['D1', 'D3'],
    officialTitle: 'Đáp án chuẩn Câu 1: Cặp độc lập của B là (D1, D3)',
    explanation:
      'Khóa A = 0 để thẻ từ không che lấp nhánh sau, bật C = 1 để mở khóa phép (B ∧ C), rồi lật B từ 0 sang 1 thu được D1(0,0,1) -> 0 và D3(0,1,1) -> 1.'
  },
  pair_c: {
    buttonLabel: 'Câu phụ: Tìm cặp độc lập cho biến C (Mã PIN)',
    officialRows: ['D2', 'D3'],
    officialTitle: 'Đáp án chuẩn Câu phụ: Cặp độc lập của C là (D2, D3)',
    explanation:
      'Khóa A = 0 để chống che lấp và bật B = 1 để cô lập C, rồi lật C từ 0 sang 1 thu được D2(0,1,0) -> 0 và D3(0,1,1) -> 1.'
  },
  min_4: {
    buttonLabel: 'Mở rộng: Gộp bộ tối thiểu 4 ca',
    officialRows: ['D1', 'D2', 'D3', 'D5'],
    officialTitle: 'Đáp án chuẩn Mở rộng: Bộ 4 ca tối thiểu {D1, D2, D3, D5} hoặc {D1, D2, D3, D6}',
    explanation:
      'Cặp B = (D1, D3) và cặp C = (D2, D3) đã dùng chung D3. Chọn thêm A = (D1, D5) hoặc A = (D2, D6) để tái sử dụng D1/D2, đạt chuẩn cận dưới N+1 = 4 ca.'
  }
};

export const Stage5ClassArena: React.FC = () => {
  const {
    submissions,
    addSubmission,
    clearSubmissions,
    isRealtimeEnabled,
    isAdmin,
    controlState,
    startArenaCountdown,
    stopArenaCountdown,
    setArenaRevealed,
    setArenaMode
  } = useLabStore();
  const arenaScopeRef = useRef<HTMLDivElement>(null);

  const [localMode, setLocalMode] = useState<ArenaChallengeMode>('pair_b');
  const [pickedIds, setPickedIds] = useState<RowId[]>([]);
  const [localFeedback, setLocalFeedback] = useState<{ kind: 'idle' | 'safe' | 'warn' | 'danger'; text: string }>({
    kind: 'idle',
    text: 'Chọn các dòng trên bảng chân trị rồi bấm Kiểm tra đáp án.'
  });
  const [lastSubmitted, setLastSubmitted] = useState<{
    studentName: string;
    note: string;
    result: ArenaEvalResult;
  } | null>(null);

  // Live security gate preview inputs
  const [gateA, setGateA] = useState<Bit>(0);
  const [gateB, setGateB] = useState<Bit>(1);
  const [gateC, setGateC] = useState<Bit>(1);
  const gateOpen = GATE_SCENARIO.evalF({ A: gateA, B: gateB, C: gateC }) === 1;

  // Local fallback timer (used when !isRealtimeEnabled)
  const [localSecondsLeft, setLocalSecondsLeft] = useState(180);
  const [localTimerRunning, setLocalTimerRunning] = useState(false);

  // Realtime synced clock tick & auto-open leaderboard modal on reveal
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [studentName, setStudentName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  const activeMode: ArenaChallengeMode = isRealtimeEnabled ? controlState.arenaMode : localMode;
  const table = useMemo(() => generateTruthTable(GATE_SCENARIO), []);

  // Reset local pick/receipt whenever Admin switches challenge mode or restarts round
  useEffect(() => {
    if (!isRealtimeEnabled) return;
    setPickedIds([]);
    setLastSubmitted(null);
    setLeaderboardOpen(false);
  }, [isRealtimeEnabled, controlState.arenaMode, controlState.arenaEndsAt]);

  useEffect(() => {
    if (isRealtimeEnabled) {
      const id = window.setInterval(() => setNowMs(Date.now()), 500);
      return () => window.clearInterval(id);
    }
    if (!localTimerRunning) return;
    const timer = window.setInterval(() => {
      setLocalSecondsLeft((prev) => {
        if (prev <= 1) {
          setLocalTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRealtimeEnabled, localTimerRunning]);

  const secondsLeft = isRealtimeEnabled
    ? controlState.arenaEndsAt
      ? Math.max(0, Math.ceil((controlState.arenaEndsAt - nowMs) / 1000))
      : 180
    : localSecondsLeft;

  const isTimeUp = isRealtimeEnabled && controlState.arenaEndsAt !== null && secondsLeft === 0;
  const isAnswerRevealed = !isRealtimeEnabled || controlState.arenaRevealed || isTimeUp;
  const isSubmissionOpen = !isRealtimeEnabled || (controlState.arenaOpen && !isTimeUp && !controlState.arenaRevealed);
  const canSubmit = !isRealtimeEnabled || isSubmissionOpen;
  const canManageArena = !isRealtimeEnabled || isAdmin;

  const prevRevealedRef = useRef<boolean>(isAnswerRevealed);
  useEffect(() => {
    if (isRealtimeEnabled && isAnswerRevealed && !prevRevealedRef.current) {
      setLeaderboardOpen(true);
    } else if (!isAnswerRevealed && prevRevealedRef.current) {
      setLeaderboardOpen(false);
    }
    prevRevealedRef.current = isAnswerRevealed;
  }, [isRealtimeEnabled, isAnswerRevealed]);

  const rankedEntries = useMemo(() => {
    if (isAnswerRevealed) {
      return sortArenaLeaderboard(submissions);
    }
    return submissions.map((submission) => ({ submission, rank: null as number | null }));
  }, [submissions, isAnswerRevealed]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          reduce: '(prefers-reduced-motion: reduce)',
          normal: '(prefers-reduced-motion: no-preference)'
        },
        (ctx) => {
          const dur = ctx.conditions?.reduce ? 0 : 0.45;
          gsap.to('.gate-leaf-left', {
            x: gateOpen ? -56 : 0,
            duration: dur,
            ease: 'power3.out'
          });
          gsap.to('.gate-leaf-right', {
            x: gateOpen ? 56 : 0,
            duration: dur,
            ease: 'power3.out'
          });
        }
      );
    },
    { scope: arenaScopeRef, dependencies: [gateOpen] }
  );

  useGSAP(
    () => {
      if (!isRealtimeEnabled || !isAnswerRevealed) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.arena-reveal-box',
          { scale: 0.97, autoAlpha: 0.5 },
          { scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power2.out' }
        );
      });
    },
    { scope: arenaScopeRef, dependencies: [isRealtimeEnabled, isAnswerRevealed] }
  );

  const toggleRow = (id: RowId) => {
    if (isRealtimeEnabled && isAnswerRevealed && !isAdmin) return;
    setPickedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectMode = (nextMode: ArenaChallengeMode) => {
    if (isRealtimeEnabled) {
      if (!isAdmin) return;
      void setArenaMode(nextMode);
      return;
    }
    setLocalMode(nextMode);
    setPickedIds([]);
    setLocalFeedback({
      kind: 'idle',
      text: 'Đã chuyển vòng thử thách. Mời chọn lại các dòng đáp án.'
    });
  };

  const handleLocalCheck = () => {
    const res = evaluateArenaAnswer(activeMode, pickedIds);
    setLocalFeedback({ kind: res.kind, text: res.message });
  };

  const handleSaveScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !canSubmit) return;
    setSubmitting(true);
    try {
      const sorted = Array.from(new Set(pickedIds)).sort();
      const evalResult = evaluateArenaAnswer(activeMode, sorted);
      const elapsed = Math.max(0, 180 - secondsLeft);
      const challengeLabel =
        activeMode === 'pair_b'
          ? 'Tìm cặp B'
          : activeMode === 'pair_c'
            ? 'Tìm cặp C'
            : 'Gộp 4 ca tối thiểu';

      await addSubmission({
        studentName: studentName.trim(),
        challengeTitle: challengeLabel,
        elapsedSeconds: elapsed,
        passed: evalResult.passed,
        note: sorted.join(', ')
      });

      if (isRealtimeEnabled) {
        setLastSubmitted({
          studentName: studentName.trim(),
          note: sorted.join(', '),
          result: evalResult
        });
      }
      setStudentName('');
    } finally {
      setSubmitting(false);
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const challengeInfo = CHALLENGE_META[activeMode];

  return (
    <div ref={arenaScopeRef} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <Timer size={20} weight="bold" />
            <span>Hoạt động lớp 8 phút: Hệ thống Mở cổng an ninh chung cư</span>
          </h2>
          <div className="control-row">
            <span
              className={`status-pill mono ${secondsLeft <= 30 ? 'is-danger' : 'is-brand'}`}
              style={{ fontSize: '1.05rem', padding: '4px 14px' }}
            >
              {mm}:{ss}
            </span>

            {isRealtimeEnabled && (
              <span
                className={`status-pill ${
                  isAnswerRevealed ? 'is-brand' : isSubmissionOpen ? 'is-safe' : 'is-warn'
                }`}
              >
                {isAnswerRevealed
                  ? isTimeUp && !controlState.arenaRevealed
                    ? 'Hết giờ, đã công bố đáp án'
                    : 'Đã công bố đáp án'
                  : isSubmissionOpen
                    ? 'Đang mở nộp bài'
                    : 'Chờ mở đấu trường'}
              </span>
            )}

            {canManageArena && (
              <>
                {isRealtimeEnabled ? (
                  <>
                    <button
                      type="button"
                      className={`btn btn-compact ${isSubmissionOpen ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() =>
                        void (isSubmissionOpen ? stopArenaCountdown() : startArenaCountdown(180))
                      }
                    >
                      {isSubmissionOpen ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
                      <span>{isSubmissionOpen ? 'Đóng nộp bài' : 'Mở Đấu trường 3:00'}</span>
                    </button>
                    <button
                      type="button"
                      className={`btn btn-compact ${controlState.arenaRevealed ? 'btn-safe' : ''}`}
                      onClick={() => void setArenaRevealed(!controlState.arenaRevealed)}
                    >
                      {controlState.arenaRevealed ? <EyeSlash size={16} /> : <Eye size={16} />}
                      <span>{controlState.arenaRevealed ? 'Ẩn đáp án' : 'Công bố đáp án'}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn-compact btn-primary"
                      onClick={() => setLocalTimerRunning((prev) => !prev)}
                    >
                      {localTimerRunning ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
                      <span>{localTimerRunning ? 'Tạm dừng' : 'Bắt đầu 3:00'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-compact"
                      onClick={() => {
                        setLocalTimerRunning(false);
                        setLocalSecondsLeft(180);
                      }}
                    >
                      <ArrowCounterClockwise size={16} />
                      <span>Đặt lại</span>
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <div className="control-row">
          {(['pair_b', 'pair_c', 'min_4'] as ArenaChallengeMode[]).map((modeKey) => {
            const isSelected = activeMode === modeKey;
            const disabledForAudience = isRealtimeEnabled && !isAdmin && !isSelected;
            return (
              <button
                key={modeKey}
                type="button"
                className={`btn btn-compact btn-wrap ${isSelected ? 'btn-primary' : ''}`}
                disabled={disabledForAudience}
                onClick={() => handleSelectMode(modeKey)}
              >
                {CHALLENGE_META[modeKey].buttonLabel}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid-2-weighted">
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Bảng chân trị F = A &or; (B &and; C), chọn đáp án của lớp</h3>
            {!isRealtimeEnabled && (
              <div className="control-row">
                <button type="button" className="btn btn-compact btn-primary" onClick={handleLocalCheck}>
                  Kiểm tra đáp án
                </button>
                <button
                  type="button"
                  className="btn btn-compact"
                  onClick={() => setPickedIds(challengeInfo.officialRows)}
                >
                  Mở đáp án chuẩn
                </button>
              </div>
            )}
          </div>

          <div className="table-scroll">
            <table className="truth-table">
              <thead>
                <tr>
                  <th className="is-center">Chọn</th>
                  <th>Dòng</th>
                  <th className="is-center">
                    A <span className="th-sub">(Thẻ từ)</span>
                  </th>
                  <th className="is-center">
                    B <span className="th-sub">(Khuôn mặt)</span>
                  </th>
                  <th className="is-center">
                    C <span className="th-sub">(PIN)</span>
                  </th>
                  <th className="is-center">B&and;C</th>
                  <th className="is-center">
                    F <span className="th-sub">(Cổng)</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {table.map((row) => {
                  const isPicked = pickedIds.includes(row.id);
                  const isOfficialRow =
                    isRealtimeEnabled && isAnswerRevealed && challengeInfo.officialRows.includes(row.id);
                  return (
                    <tr
                      key={row.id}
                      className={isOfficialRow ? 'is-safe' : isPicked ? 'is-selected' : ''}
                      style={{ cursor: 'pointer' }}
                      onClick={() => toggleRow(row.id)}
                    >
                      <td className="is-center">
                        <input
                          type="checkbox"
                          checked={isPicked}
                          onChange={() => {}}
                          aria-label={`Chọn ${row.id}`}
                        />
                      </td>
                      <td className="mono">
                        <strong>{row.id}</strong>
                      </td>
                      <td className="is-center">
                        <span className={`bit-cell ${row.A === 1 ? 'is-one' : 'is-zero'}`}>{row.A}</span>
                      </td>
                      <td className="is-center">
                        <span className={`bit-cell ${row.B === 1 ? 'is-one' : 'is-zero'}`}>{row.B}</span>
                      </td>
                      <td className="is-center">
                        <span className={`bit-cell ${row.C === 1 ? 'is-one' : 'is-zero'}`}>{row.C}</span>
                      </td>
                      <td className="mono is-center">{row.subExpr}</td>
                      <td className="is-center">
                        <span className={`bit-cell ${row.F === 1 ? 'is-one' : 'is-danger'}`}>{row.F}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {!isRealtimeEnabled ? (
            <div
              className={`callout ${
                localFeedback.kind === 'safe'
                  ? 'is-safe'
                  : localFeedback.kind === 'warn'
                    ? 'is-warn'
                    : localFeedback.kind === 'danger'
                      ? 'is-danger'
                      : 'is-brand'
              }`}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {localFeedback.kind === 'safe' && <CheckCircle size={20} weight="fill" />}
              {(localFeedback.kind === 'warn' || localFeedback.kind === 'danger') && (
                <Warning size={20} weight="fill" />
              )}
              <span>{localFeedback.text}</span>
            </div>
          ) : isAnswerRevealed ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div
                className="callout is-safe arena-reveal-box"
                style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
              >
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle size={18} weight="fill" />
                  <span>{challengeInfo.officialTitle}</span>
                </strong>
                <span>{challengeInfo.explanation}</span>
              </div>

              {lastSubmitted && (
                <div
                  className={`callout ${
                    lastSubmitted.result.kind === 'safe'
                      ? 'is-safe'
                      : lastSubmitted.result.kind === 'warn'
                        ? 'is-warn'
                        : 'is-danger'
                  }`}
                >
                  <strong>
                    Bài nộp của {lastSubmitted.studentName} ({lastSubmitted.note || 'Chưa chọn'}):{' '}
                  </strong>
                  <span>{lastSubmitted.result.message}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="callout is-brand">
              {lastSubmitted ? (
                <span>
                  Đã ghi nhận bài nộp của <strong>{lastSubmitted.studentName}</strong> (
                  <span className="mono">{lastSubmitted.note || 'Chưa chọn'}</span>). Kết quả đúng hay sai sẽ tự động công bố khi hết giờ 00:00 hoặc khi người điều phối bấm Công bố đáp án.
                </span>
              ) : (
                <span>
                  Chế độ thi trực tiếp: Hãy tích các dòng đáp án bên trên, nhập tên và nộp bài. Đáp án chuẩn và kết quả bảng xếp hạng sẽ mở đồng loạt khi hết 3 phút!
                </span>
              )}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              {gateOpen ? <DoorOpen size={20} weight="bold" /> : <LockKey size={20} weight="bold" />}
              <span>Mô phỏng Cổng an ninh 2D</span>
            </h3>
            <span className={`status-pill ${gateOpen ? 'is-safe' : 'is-danger'}`}>
              {gateOpen ? 'Cổng mở (F = 1)' : 'Cổng khóa (F = 0)'}
            </span>
          </div>

          <svg
            viewBox="0 0 380 175"
            role="img"
            aria-label="Mô phỏng cổng an ninh đóng mở theo logic A hoặc (B và C)"
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)'
            }}
          >
            <rect x="20" y="18" width="340" height="142" rx="8" fill="var(--bg-muted)" stroke="var(--border-strong)" />
            <rect x="115" y="34" width="150" height="122" fill={gateOpen ? 'var(--signal-safe-bg)' : 'var(--bg-surface)'} />
            <text
              x="190"
              y="98"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={gateOpen ? 'var(--signal-safe)' : 'var(--ink-secondary)'}
            >
              {gateOpen ? 'Lối vào mở' : 'Đang khóa'}
            </text>
            <g className="gate-leaf-left">
              <rect x="115" y="34" width="74" height="122" fill="var(--brand-primary)" stroke="var(--ink-on-brand)" />
            </g>
            <g className="gate-leaf-right">
              <rect x="191" y="34" width="74" height="122" fill="var(--brand-primary)" stroke="var(--ink-on-brand)" />
            </g>
            <rect x="105" y="22" width="170" height="14" rx="4" fill="var(--ink-primary)" />
          </svg>

          <div className="control-row">
            <button
              type="button"
              className={`btn btn-compact ${gateA === 1 ? 'btn-danger' : ''}`}
              onClick={() => setGateA((p) => (p === 1 ? 0 : 1))}
            >
              Thẻ từ A = {gateA}
            </button>
            <button
              type="button"
              className={`btn btn-compact ${gateB === 1 ? 'btn-primary' : ''}`}
              onClick={() => setGateB((p) => (p === 1 ? 0 : 1))}
            >
              Khuôn mặt B = {gateB}
            </button>
            <button
              type="button"
              className={`btn btn-compact ${gateC === 1 ? 'btn-primary' : ''}`}
              onClick={() => setGateC((p) => (p === 1 ? 0 : 1))}
            >
              Mã PIN C = {gateC}
            </button>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-3)' }}>
            <div className="panel-header" style={{ marginBottom: 'var(--space-2)' }}>
              <span className="panel-title" style={{ fontSize: '0.94rem' }}>
                <Trophy size={18} weight="bold" />
                <span>
                  {isRealtimeEnabled ? 'Bảng xếp hạng lớp học trực tiếp' : 'Ghi nhận bạn trả lời nhanh dưới lớp'}
                </span>
              </span>
              <div className="control-row">
                {isAnswerRevealed && submissions.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-compact btn-primary"
                    onClick={() => setLeaderboardOpen(true)}
                  >
                    <Trophy size={15} weight="fill" />
                    <span>Xem Bảng xếp hạng</span>
                  </button>
                )}
                {submissions.length > 0 && canManageArena && (
                  <button type="button" className="btn btn-compact" onClick={() => void clearSubmissions()}>
                    Xóa danh sách
                  </button>
                )}
              </div>
            </div>

            {canSubmit ? (
              <form onSubmit={(e) => void handleSaveScore(e)} className="control-row" style={{ marginBottom: 'var(--space-2)' }}>
                <input
                  type="text"
                  maxLength={50}
                  placeholder="Nhập tên của bạn để nộp đáp án..."
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  style={{ flex: '1 1 180px' }}
                />
                <button type="submit" className="btn btn-safe" disabled={submitting || pickedIds.length === 0}>
                  {submitting ? 'Đang gửi...' : isRealtimeEnabled ? 'Nộp lên màn chiếu' : 'Lưu kết quả'}
                </button>
              </form>
            ) : (
              <div className="callout is-warn" style={{ marginBottom: 'var(--space-2)' }}>
                {isAnswerRevealed
                  ? 'Đã khóa nộp bài vì đã hết thời gian hoặc đã công bố đáp án.'
                  : 'Đấu trường nộp bài đang tạm đóng. Chờ người điều phối bấm "Mở Đấu trường 3:00" để gửi đáp án!'}
              </div>
            )}

            {submissions.length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                Chưa có lượt nộp nào. Khi lớp gửi đáp án, tên thí sinh sẽ hiển thị ngay tại đây.
              </p>
            ) : (
              <div className="table-scroll">
                <table className="truth-table">
                  <thead>
                    <tr>
                      <th>Sinh viên</th>
                      <th>Thử thách</th>
                      <th>Đáp án</th>
                      <th>Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankedEntries.map(({ submission: item, rank }) => {
                      const rowClass = isAnswerRevealed
                        ? item.passed
                          ? 'is-safe'
                          : 'is-danger'
                        : undefined;
                      return (
                        <tr key={item.id} className={rowClass}>
                          <td>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <strong>{item.studentName}</strong>
                              {rank && rank <= 3 && (
                                <span className="status-pill is-safe">
                                  <Medal size={13} weight="fill" /> Hạng {rank}
                                </span>
                              )}
                            </span>
                          </td>
                          <td>{item.challengeTitle}</td>
                          <td className="mono">
                            {isAnswerRevealed ? item.note || 'Chưa chọn' : 'Đã ẩn (chờ công bố)'}
                          </td>
                          <td className="mono">{item.elapsedSeconds}s</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      <ArenaLeaderboardModal
        open={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        submissions={submissions}
        officialTitle={challengeInfo.officialTitle}
        officialExplanation={challengeInfo.explanation}
      />
    </div>
  );
};
