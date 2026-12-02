import React, { useState } from 'react';
import { SlidersHorizontal, WarningOctagon, CheckCircle, Repeat } from '@phosphor-icons/react';
import type { Bit } from '../engine/types';

export const Stage6LimitsBoundary: React.FC = () => {
  const [speedV, setSpeedV] = useState<number>(30);
  const [repA, setRepA] = useState<Bit>(0);
  const [repB, setRepB] = useState<Bit>(1);
  const [repC, setRepC] = useState<Bit>(1);

  // Fixed A=1 (d < 10m), C=0 (pedal not pressed) to isolate condition B
  const specB: Bit = speedV > 30 ? 1 : 0;
  const buggyB: Bit = speedV >= 30 ? 1 : 0;
  const isBoundaryBugHit = specB !== buggyB;

  const repF: Bit = (repA === 1 && repB === 1) || (repA === 0 && repC === 1) ? 1 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="grid-2-weighted">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <SlidersHorizontal size={20} weight="bold" />
              <span>Thí nghiệm 1: Lỗi biên toán tử so sánh (v &gt; 30 vs v &ge; 30)</span>
            </h2>
            <span className={`status-pill ${isBoundaryBugHit ? 'is-danger' : 'is-safe'}`}>
              {isBoundaryBugHit ? 'Lệch kết quả ngay tại biên!' : 'Hai hàm cho kết quả giống nhau'}
            </span>
          </div>

          <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            Giữ cố định vật cản gần (<span className="mono">d = 6 m, A = 1</span>) và chưa đạp phanh (
            <span className="mono">C = 0</span>). Bộ MC/DC dùng <span className="mono">v = 20</span> (B=0) và{' '}
            <span className="mono">v = 50</span> (B=1) đạt <strong>100% MC/DC</strong> nhưng vẫn bỏ lọt lỗi viết nhầm dấu <span className="mono">&ge;</span>.
          </p>

          <div className="control-row">
            <button type="button" className="btn btn-compact" onClick={() => setSpeedV(20)}>
              Ca MC/DC (B=0): v = 20 km/h
            </button>
            <button type="button" className="btn btn-compact" onClick={() => setSpeedV(50)}>
              Ca MC/DC (B=1): v = 50 km/h
            </button>
            <button type="button" className="btn btn-compact btn-danger" onClick={() => setSpeedV(30)}>
              Nhảy tới điểm biên: v = 30.0 km/h
            </button>
          </div>

          <div>
            <div className="control-row" style={{ justifyContent: 'space-between' }}>
              <label htmlFor="s6-speed-slider">Thanh trượt vận tốc tinh chỉnh (bước 0.5 km/h):</label>
              <span className="status-pill is-brand mono">v = {speedV.toFixed(1)} km/h</span>
            </div>
            <input
              id="s6-speed-slider"
              type="range"
              min={0}
              max={60}
              step={0.5}
              value={speedV}
              onChange={(e) => setSpeedV(Number(e.target.value))}
            />
          </div>

          {/* Number line SVG */}
          <svg
            viewBox="0 0 600 96"
            role="img"
            aria-label="Trục số vận tốc minh họa điểm biên 30 km/h"
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)'
            }}
          >
            <line x1="40" y1="54" x2="560" y2="54" stroke="var(--border-strong)" strokeWidth="4" />
            {/* Boundary marker at v = 30 (x = 300) */}
            <line x1="300" y1="22" x2="300" y2="76" stroke="var(--signal-danger)" strokeWidth="2.5" strokeDasharray="4 3" />
            <text x="300" y="17" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--signal-danger)">
              Biên 30.0 km/h
            </text>
            {/* MC/DC sample points v=20 (x=213) and v=50 (x=473) */}
            <circle cx={40 + (20 / 60) * 520} cy="54" r="6" fill="var(--brand-primary)" />
            <text x={40 + (20 / 60) * 520} y="82" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--brand-primary)">
              20 (MC/DC)
            </text>
            <circle cx={40 + (50 / 60) * 520} cy="54" r="6" fill="var(--brand-primary)" />
            <text x={40 + (50 / 60) * 520} y="82" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--brand-primary)">
              50 (MC/DC)
            </text>
            {/* Current v marker */}
            <circle
              cx={40 + (speedV / 60) * 520}
              cy="54"
              r="9"
              fill={isBoundaryBugHit ? 'var(--signal-danger)' : 'var(--signal-safe)'}
              stroke="var(--bg-surface)"
              strokeWidth="2.5"
            />
          </svg>

          <div className="metric-strip">
            <div className="metric-box">
              <span className="metric-label">Đặc tả chuẩn (v &gt; 30)</span>
              <span className="metric-value mono" style={{ color: 'var(--brand-primary)' }}>
                F = {specB} ({specB === 1 ? 'Phanh' : 'Chưa phanh'})
              </span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Code lập trình nhầm (v &ge; 30)</span>
              <span
                className="metric-value mono"
                style={{ color: isBoundaryBugHit ? 'var(--signal-danger)' : 'var(--signal-safe)' }}
              >
                F&apos; = {buggyB} ({buggyB === 1 ? 'Phanh' : 'Chưa phanh'})
              </span>
            </div>
          </div>

          <div className={`callout ${isBoundaryBugHit ? 'is-danger' : 'is-safe'}`} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isBoundaryBugHit ? <WarningOctagon size={20} weight="fill" /> : <CheckCircle size={20} weight="fill" />}
            <span>
              {isBoundaryBugHit
                ? 'Đạt 100% MC/DC vẫn lọt lỗi! MC/DC coi "v > 30" là 1 biến 0/1 nên phải kết hợp Phân tích giá trị biên (v = 30).'
                : 'Tại vận tốc này, cả đặc tả và code lỗi đều cho cùng 1 kết quả nên lỗi biên bị che khuất.'}
            </span>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Repeat size={20} weight="bold" />
              <span>Thí nghiệm 2: Biến lặp &amp; Lập luận 3 lớp (Slide VI.2)</span>
            </h3>
          </div>

          <div className="callout is-brand">
            <strong>Biểu thức có biến lặp:</strong>{' '}
            <span className="mono">F = (A &and; B) &or; (&not;A &and; C)</span>. Vì <span className="mono">A</span> xuất hiện ở cả 2 nhánh, mỗi lần đổi <span className="mono">A</span> thì cả <span className="mono">A</span> lẫn <span className="mono">&not;A</span> cùng lật &rarr; cần biến thể <strong>Masking MC/DC</strong>.
          </div>

          <div className="control-row">
            <button
              type="button"
              className={`btn btn-compact ${repA === 1 ? 'btn-primary' : ''}`}
              onClick={() => setRepA((p) => (p === 1 ? 0 : 1))}
            >
              A = {repA} (&not;A = {repA === 1 ? 0 : 1})
            </button>
            <button
              type="button"
              className={`btn btn-compact ${repB === 1 ? 'btn-primary' : ''}`}
              onClick={() => setRepB((p) => (p === 1 ? 0 : 1))}
            >
              B = {repB}
            </button>
            <button
              type="button"
              className={`btn btn-compact ${repC === 1 ? 'btn-primary' : ''}`}
              onClick={() => setRepC((p) => (p === 1 ? 0 : 1))}
            >
              C = {repC}
            </button>
            <span className={`status-pill ${repF === 1 ? 'is-safe' : 'is-danger'} mono`}>F = {repF}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div className="callout is-safe">
              <strong>Lớp 1 (Đảm bảo gì):</strong> Chứng minh từng điều kiện nguyên tử có tác động độc lập, phát hiện lỗi nhầm toán tử logic (&and;/&or;/&not;) hoặc biến dư thừa.
            </div>
            <div className="callout is-warn">
              <strong>Lớp 2 (Không đảm bảo gì):</strong> Không phát hiện lỗi biên (&gt; thành &ge;), thiếu điều kiện trong đặc tả, hoặc phụ thuộc chéo ngoài biểu thức.
            </div>
            <div className="callout">
              <strong>Lớp 3 (Vì sao vẫn dùng):</strong> Giảm chi phí từ 2^N xuống tuyến tính N+1 (bắt buộc ở DO-178C DAL A và khuyến nghị cao ở ISO 26262 ASIL D) khi kết hợp cùng kiểm thử biên.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
