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
  Warning
} from '@phosphor-icons/react';
import { evaluateTestSuite, generateTruthTable } from '../engine/mcdcEngine';
import { GATE_SCENARIO } from '../engine/scenarios';
import type { Bit, RowId } from '../engine/types';
import { useLabStore } from '../state/labStore';

gsap.registerPlugin(useGSAP);

type ArenaMode = 'pair_b' | 'pair_c' | 'min_4';

export const Stage5ClassArena: React.FC = () => {
  const {
    submissions,
    addSubmission,
    clearSubmissions,
    isRealtimeEnabled,
    isAdmin,
    controlState,
    startArenaCountdown,
    stopArenaCountdown
  } = useLabStore();
  const doorScopeRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<ArenaMode>('pair_b');
  const [pickedIds, setPickedIds] = useState<RowId[]>([]);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'safe' | 'warn' | 'danger'; text: string }>({
    kind: 'idle',
    text: 'Chọn các dòng trên bảng chân trị rồi bấm Kiểm tra đáp án.'
  });

  // Live security gate preview inputs
  const [gateA, setGateA] = useState<Bit>(0);
  const [gateB, setGateB] = useState<Bit>(1);
  const [gateC, setGateC] = useState<Bit>(1);
  const gateOpen = GATE_SCENARIO.evalF({ A: gateA, B: gateB, C: gateC }) === 1;

  // Local fallback timer (used when !isRealtimeEnabled)
  const [localSecondsLeft, setLocalSecondsLeft] = useState(180);
  const [localTimerRunning, setLocalTimerRunning] = useState(false);

  // Realtime synced clock tick
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [studentName, setStudentName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const table = useMemo(() => generateTruthTable(GATE_SCENARIO), []);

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

  const canSubmit = !isRealtimeEnabled || controlState.arenaOpen || isAdmin;
  const canManageArena = !isRealtimeEnabled || isAdmin;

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
    { scope: doorScopeRef, dependencies: [gateOpen] }
  );

  const toggleRow = (id: RowId) => {
    setPickedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const switchMode = (nextMode: ArenaMode) => {
    setMode(nextMode);
    setPickedIds([]);
    setFeedback({
      kind: 'idle',
      text: 'Đã chuyển vòng thử thách. Mời chọn lại các dòng đáp án.'
    });
  };

  const handleCheck = () => {
    const sorted = [...pickedIds].sort();
    if (mode === 'pair_b') {
      if (sorted.length !== 2) {
        setFeedback({ kind: 'warn', text: 'Một cặp độc lập phải gồm đúng 2 dòng trên bảng chân trị.' });
        return;
      }
      if (sorted[0] === 'D1' && sorted[1] === 'D3') {
        setFeedback({
          kind: 'safe',
          text: 'Chính xác tuyệt đối! Cặp (D1, D3): giữ A=0 (chống che lấp), giữ C=1 (mở nhánh B∧C), chỉ B đổi 0->1 làm F đổi 0->1.'
        });
        return;
      }
      const rows = sorted.map((id) => table.find((r) => r.id === id)!);
      if (rows.some((r) => r.A === 1)) {
        setFeedback({
          kind: 'danger',
          text: 'Bẫy che lấp! Có dòng chứa A = 1 (thẻ từ hợp lệ đã ép cổng mở F = 1 bất kể B). Phải khóa A = 0!'
        });
        return;
      }
      setFeedback({
        kind: 'danger',
        text: 'Chưa đúng: cặp bạn chọn chưa giữ nguyên (A=0, C=1) và làm F đảo chiều chỉ do biến B.'
      });
      return;
    }

    if (mode === 'pair_c') {
      if (sorted.length !== 2) {
        setFeedback({ kind: 'warn', text: 'Một cặp độc lập phải gồm đúng 2 dòng trên bảng chân trị.' });
        return;
      }
      if (sorted[0] === 'D2' && sorted[1] === 'D3') {
        setFeedback({
          kind: 'safe',
          text: 'Chính xác! Cặp (D2, D3): giữ A=0 và B=1, chỉ mã PIN (C) đổi 0->1 làm cổng đổi từ Đóng sang Mở.'
        });
        return;
      }
      setFeedback({
        kind: 'danger',
        text: 'Chưa đúng: để cô lập C trong F = A ∨ (B ∧ C), phải khóa A = 0 và bật B = 1.'
      });
      return;
    }

    const report = evaluateTestSuite(GATE_SCENARIO, sorted);
    if (report.isMinimal) {
      setFeedback({
        kind: 'safe',
        text: `Xuất sắc! Bộ {${sorted.join(', ')}} đạt 100% Unique-Cause MC/DC với đúng tối thiểu N+1 = 4 ca.`
      });
      return;
    }
    if (report.isRedundantMcdc) {
      setFeedback({
        kind: 'warn',
        text: `Đạt 100% MC/DC nhưng bị dính bẫy ${sorted.length} ca! Hãy chọn cặp của A dùng chung được D1 hoặc D2 để rút về 4 ca.`
      });
      return;
    }
    setFeedback({
      kind: 'danger',
      text: `Mới đạt ${report.mcdcPercent}% MC/DC (${report.coveredVarsCount}/3 biến có cặp độc lập). Cần phủ đủ cả A, B và C.`
    });
  };

  const handleSaveScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !canSubmit) return;
    setSubmitting(true);
    try {
      const elapsed = Math.max(0, 180 - secondsLeft);
      const challengeLabel =
        mode === 'pair_b' ? 'Tìm cặp B' : mode === 'pair_c' ? 'Tìm cặp C' : 'Gộp 4 ca tối thiểu';
      await addSubmission({
        studentName: studentName.trim(),
        challengeTitle: challengeLabel,
        elapsedSeconds: elapsed,
        passed: feedback.kind === 'safe',
        note: pickedIds.join(', ')
      });
      setStudentName('');
    } finally {
      setSubmitting(false);
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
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
              <span className={`status-pill ${controlState.arenaOpen ? 'is-safe' : 'is-warn'}`}>
                {controlState.arenaOpen ? 'Đang mở nộp bài' : 'Chờ mở đấu trường'}
              </span>
            )}

            {canManageArena && (
              <>
                {isRealtimeEnabled ? (
                  <button
                    type="button"
                    className={`btn btn-compact ${controlState.arenaOpen ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() =>
                      void (controlState.arenaOpen ? stopArenaCountdown() : startArenaCountdown(180))
                    }
                  >
                    {controlState.arenaOpen ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
                    <span>{controlState.arenaOpen ? 'Đóng nộp bài' : 'Mở Đấu trường 3:00'}</span>
                  </button>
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
          <button
            type="button"
            className={`btn btn-compact ${mode === 'pair_b' ? 'btn-primary' : ''}`}
            onClick={() => switchMode('pair_b')}
          >
            Câu 1: Tìm cặp độc lập cho biến B (Khuôn mặt AI)
          </button>
          <button
            type="button"
            className={`btn btn-compact ${mode === 'pair_c' ? 'btn-primary' : ''}`}
            onClick={() => switchMode('pair_c')}
          >
            Câu phụ: Tìm cặp độc lập cho biến C (Mã PIN)
          </button>
          <button
            type="button"
            className={`btn btn-compact ${mode === 'min_4' ? 'btn-primary' : ''}`}
            onClick={() => switchMode('min_4')}
          >
            Mở rộng: Gộp bộ tối thiểu 4 ca
          </button>
        </div>
      </section>

      <div className="grid-2-weighted">
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Bảng chân trị F = A &or; (B &and; C) — chọn đáp án của lớp</h3>
            <div className="control-row">
              <button type="button" className="btn btn-compact btn-primary" onClick={handleCheck}>
                Kiểm tra đáp án
              </button>
              {canManageArena && (
                <button
                  type="button"
                  className="btn btn-compact"
                  onClick={() =>
                    setPickedIds(
                      mode === 'pair_b'
                        ? ['D1', 'D3']
                        : mode === 'pair_c'
                          ? ['D2', 'D3']
                          : ['D1', 'D2', 'D3', 'D5']
                    )
                  }
                >
                  Mở đáp án chuẩn
                </button>
              )}
            </div>
          </div>

          <table className="truth-table">
            <thead>
              <tr>
                <th>Chọn</th>
                <th>Dòng</th>
                <th>A (Thẻ từ)</th>
                <th>B (Khuôn mặt)</th>
                <th>C (PIN)</th>
                <th>B&and;C</th>
                <th>F (Cổng)</th>
              </tr>
            </thead>
            <tbody>
              {table.map((row) => {
                const isPicked = pickedIds.includes(row.id);
                return (
                  <tr
                    key={row.id}
                    className={isPicked ? 'is-selected' : ''}
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleRow(row.id)}
                  >
                    <td>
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
                    <td>
                      <span className={`bit-cell ${row.A === 1 ? 'is-one' : 'is-zero'}`}>{row.A}</span>
                    </td>
                    <td>
                      <span className={`bit-cell ${row.B === 1 ? 'is-one' : 'is-zero'}`}>{row.B}</span>
                    </td>
                    <td>
                      <span className={`bit-cell ${row.C === 1 ? 'is-one' : 'is-zero'}`}>{row.C}</span>
                    </td>
                    <td className="mono">{row.subExpr}</td>
                    <td>
                      <span className={`bit-cell ${row.F === 1 ? 'is-one' : 'is-danger'}`}>{row.F}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div
            className={`callout ${
              feedback.kind === 'safe'
                ? 'is-safe'
                : feedback.kind === 'warn'
                  ? 'is-warn'
                  : feedback.kind === 'danger'
                    ? 'is-danger'
                    : 'is-brand'
            }`}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            {feedback.kind === 'safe' && <CheckCircle size={20} weight="fill" />}
            {(feedback.kind === 'warn' || feedback.kind === 'danger') && <Warning size={20} weight="fill" />}
            <span>{feedback.text}</span>
          </div>
        </section>

        <section className="panel" ref={doorScopeRef}>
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
              {submissions.length > 0 && canManageArena && (
                <button type="button" className="btn btn-compact" onClick={() => void clearSubmissions()}>
                  Xóa danh sách
                </button>
              )}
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
                <button type="submit" className="btn btn-safe" disabled={submitting}>
                  {submitting ? 'Đang gửi...' : isRealtimeEnabled ? 'Nộp lên màn chiếu' : 'Lưu kết quả'}
                </button>
              </form>
            ) : (
              <div className="callout is-warn" style={{ marginBottom: 'var(--space-2)' }}>
                Đấu trường nộp bài đang tạm đóng. Chờ người điều phối bấm &ldquo;Mở Đấu trường 3:00&rdquo; để gửi đáp án của bạn!
              </div>
            )}

            {submissions.length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                Chưa có lượt nộp nào. Khi mời lớp trả lời xong, tên và đáp án sẽ hiện ngay tại đây.
              </p>
            ) : (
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
                  {submissions.map((item) => (
                    <tr key={item.id} className={item.passed ? 'is-safe' : ''}>
                      <td>
                        <strong>{item.studentName}</strong>
                      </td>
                      <td>{item.challengeTitle}</td>
                      <td className="mono">{item.note || 'Chưa chọn'}</td>
                      <td className="mono">{item.elapsedSeconds}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
