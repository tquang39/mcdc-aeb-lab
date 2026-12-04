import React, { useState } from 'react';
import { GitBranch, Scissors, Lightning, CheckCircle } from '@phosphor-icons/react';
import { LogicCircuitSvg } from '../components/LogicCircuitSvg';
import type { Bit } from '../engine/types';

export const Stage2LogicCircuit: React.FC = () => {
  const [A, setA] = useState<Bit>(1);
  const [B, setB] = useState<Bit>(1);
  const [C, setC] = useState<Bit>(1);
  const [cutWire, setCutWire] = useState<'none' | 'A' | 'B'>('none');

  const effectiveA: Bit = cutWire === 'A' ? 0 : A;
  const effectiveB: Bit = cutWire === 'B' ? 0 : B;
  const expectedF: Bit = (A === 1 && B === 1) || C === 1 ? 1 : 0;
  const actualF: Bit = (effectiveA === 1 && effectiveB === 1) || C === 1 ? 1 : 0;
  const faultHidden = cutWire !== 'none' && expectedF === actualF;

  const activeQuickDemo: 'dc_blindspot' | 'catch_a' | null =
    A === 1 && B === 1 && C === 1 && cutWire === 'A'
      ? 'dc_blindspot'
      : A === 1 && B === 1 && C === 0 && cutWire === 'A'
        ? 'catch_a'
        : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="grid-2-weighted">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <GitBranch size={20} weight="bold" />
              <span>Mạch cổng logic &amp; Hiện tượng Che lấp (Masking)</span>
            </h2>
            {faultHidden && (
              <span className="status-pill is-warn">Lỗi đứt dây {cutWire} đang bị che lấp!</span>
            )}
          </div>

          <LogicCircuitSvg A={A} B={B} C={C} cutWire={cutWire} />

          <div className="callout is-brand" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ fontWeight: 700 }}>Câu lệnh điều kiện:</div>
            <div className="mono" style={{ fontSize: '0.92rem', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
              <span>if ((</span>
              <span className={`status-pill ${effectiveA === 1 ? 'is-brand' : ''}`}>
                d &lt; 10 [A={effectiveA}]
              </span>
              <span>&amp;&amp;</span>
              <span className={`status-pill ${effectiveB === 1 ? 'is-brand' : ''}`}>
                v &gt; 30 [B={effectiveB}]
              </span>
              <span>) ||</span>
              <span className={`status-pill ${C === 1 ? 'is-danger' : ''}`}>
                pedal [C={C}]
              </span>
              <span>) &rarr;</span>
              <span className={`status-pill ${actualF === 1 ? 'is-safe' : ''}`}>
                Decision F = {actualF}
              </span>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Lightning size={20} weight="bold" />
              <span>Bảng 3 công tắc độc lập &amp; Phá hoại dây</span>
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div className="control-row" style={{ justifyContent: 'space-between' }}>
              <span>
                <strong>Công tắc A:</strong> Radar vật cản (&lt; 10 m)
              </span>
              <button
                type="button"
                className={`btn btn-compact ${A === 1 ? 'btn-primary' : ''}`}
                onClick={() => setA((prev) => (prev === 1 ? 0 : 1))}
              >
                A = {A}
              </button>
            </div>

            <div className="control-row" style={{ justifyContent: 'space-between' }}>
              <span>
                <strong>Công tắc B:</strong> Tốc độ cao (&gt; 30 km/h)
              </span>
              <button
                type="button"
                className={`btn btn-compact ${B === 1 ? 'btn-primary' : ''}`}
                onClick={() => setB((prev) => (prev === 1 ? 0 : 1))}
              >
                B = {B}
              </button>
            </div>

            <div className="control-row" style={{ justifyContent: 'space-between' }}>
              <span>
                <strong>Công tắc C:</strong> Tài xế đạp phanh gấp
              </span>
              <button
                type="button"
                className={`btn btn-compact ${C === 1 ? 'btn-danger' : ''}`}
                onClick={() => setC((prev) => (prev === 1 ? 0 : 1))}
              >
                C = {C}
              </button>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-3)' }}>
            <div style={{ fontWeight: 700, marginBottom: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Scissors size={18} />
              <span>Thí nghiệm cắt đứt dây cảm biến (kẹt ở 0):</span>
            </div>
            <div className="control-row">
              <button
                type="button"
                className={`btn btn-compact ${cutWire === 'none' ? 'btn-safe' : ''}`}
                onClick={() => setCutWire('none')}
              >
                Dây bình thường
              </button>
              <button
                type="button"
                className={`btn btn-compact ${cutWire === 'A' ? 'btn-danger' : ''}`}
                onClick={() => setCutWire('A')}
              >
                Cắt dây A (kẹt 0)
              </button>
              <button
                type="button"
                className={`btn btn-compact ${cutWire === 'B' ? 'btn-danger' : ''}`}
                onClick={() => setCutWire('B')}
              >
                Cắt dây B (kẹt 0)
              </button>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-3)' }}>
            <div style={{ fontWeight: 700, marginBottom: 'var(--space-2)' }}>Kịch bản chứng minh nhanh trên lớp:</div>
            <div className="control-row">
              <button
                type="button"
                className={`btn btn-compact ${activeQuickDemo === 'dc_blindspot' ? 'btn-primary' : ''}`}
                aria-pressed={activeQuickDemo === 'dc_blindspot'}
                onClick={() => {
                  setA(1);
                  setB(1);
                  setC(1);
                  setCutWire('A');
                }}
              >
                1. Điểm mù DC tại (1,1,1)
              </button>
              <button
                type="button"
                className={`btn btn-compact ${activeQuickDemo === 'catch_a' ? 'btn-primary' : ''}`}
                aria-pressed={activeQuickDemo === 'catch_a'}
                onClick={() => {
                  setA(1);
                  setB(1);
                  setC(0);
                  setCutWire('A');
                }}
              >
                2. Bắt lỗi bằng cặp A (D6)
              </button>
            </div>
          </div>

          <div className={`callout ${expectedF !== actualF ? 'is-danger' : faultHidden ? 'is-warn' : 'is-safe'}`}>
            {expectedF !== actualF ? (
              <span>
                <strong>Phát hiện hỏng cảm biến!</strong> Đáng lẽ <span className="mono">F = {expectedF}</span> nhưng mạch chỉ xuất{' '}
                <span className="mono">F = {actualF}</span> do đứt dây {cutWire}.
              </span>
            ) : faultHidden ? (
              <span>
                <strong>Lỗi bị giấu kín!</strong> Dây {cutWire} đã đứt nhưng đầu ra <span className="mono">F = {actualF}</span> vẫn giống hệt lý thuyết ({expectedF}) vì đang bị che lấp.
              </span>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle size={18} weight="fill" />
                Mạch hoạt động đúng theo thiết kế (<span className="mono">F = {actualF}</span>).
              </span>
            )}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Hệ thống phân cấp tiêu chí bao phủ logic (Ammann &amp; Offutt, 2016)</h3>
        </div>
        <div className="grid-3">
          <div className="callout">
            <strong>DC &sub; C/DC (tối thiểu 2 ca):</strong> Chỉ cần <span className="mono">F</span> và từng biến nhận cả 0 và 1. Không chống được che lấp.
          </div>
          <div className="callout is-brand">
            <strong>Unique-Cause MC/DC (N+1 ca):</strong> Khi chứng minh biến X độc lập, chỉ X đổi bit, mọi biến còn lại giữ nguyên và F đảo chiều.
          </div>
          <div className="callout">
            <strong>MCC (vét cạn 2^N ca):</strong> Thử toàn bộ tổ hợp. An toàn tuyệt đối nhưng bùng nổ hàm mũ khi N lớn.
          </div>
        </div>
      </section>
    </div>
  );
};
