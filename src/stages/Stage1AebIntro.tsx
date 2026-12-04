import React, { useState } from 'react';
import { Gauge, ClockCountdown, Warning, CheckCircle } from '@phosphor-icons/react';
import { AebTrackCanvas } from '../components/AebTrackCanvas';
import { AEB_SCENARIO } from '../engine/scenarios';
import type { Bit } from '../engine/types';

function formatSimulationDuration(cases: number): string {
  const seconds = cases * 10;
  if (seconds < 60) return `${seconds} giây`;
  if (seconds < 3600) return `~${Math.round(seconds / 60)} phút`;
  if (seconds < 86400) return `~${(seconds / 3600).toFixed(1)} giờ`;
  const days = seconds / 86400;
  if (days < 30) return `~${Math.round(days)} ngày`;
  if (days < 365) return `~${Math.round(days / 30)} tháng`;
  const years = days / 365;
  return `~${Math.round(years).toLocaleString('vi-VN')} năm`;
}

export const Stage1AebIntro: React.FC = () => {
  const [distance, setDistance] = useState(6);
  const [speed, setSpeed] = useState(50);
  const [pedal, setPedal] = useState(false);
  const [condN, setCondN] = useState(30);
  const [trapSpeed, setTrapSpeed] = useState(45);

  const A: Bit = distance < 10 ? 1 : 0;
  const B: Bit = speed > 30 ? 1 : 0;
  const C: Bit = pedal ? 1 : 0;
  const F = AEB_SCENARIO.evalF({ A, B, C });

  const activePreset: 'D6' | 'D4' | 'D2' | 'D1' | null =
    A === 1 && B === 1 && C === 0
      ? 'D6'
      : A === 1 && B === 0 && C === 0
        ? 'D4'
        : A === 0 && B === 1 && C === 0
          ? 'D2'
          : A === 0 && B === 0 && C === 1
            ? 'D1'
            : null;

  const mccCases = Math.pow(2, condN);
  const mcdcCases = condN + 1;

  const trapX: Bit = trapSpeed > 60 ? 1 : 0;
  const trapY: Bit = trapSpeed > 30 ? 1 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="grid-2-weighted">
        <section className="panel">
          <AebTrackCanvas
            distanceMeters={distance}
            speedKmh={speed}
            pedalPressed={pedal}
            expectedOutput={F}
            actualOutput={F}
          />
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Gauge size={20} weight="bold" />
              <span>Điều khiển tình huống thực tế (AEB)</span>
            </h2>
          </div>

          <div className="control-row">
            <button
              type="button"
              className={`btn btn-compact ${activePreset === 'D6' ? 'btn-primary' : ''}`}
              aria-pressed={activePreset === 'D6'}
              onClick={() => {
                setDistance(6);
                setSpeed(50);
                setPedal(false);
              }}
            >
              D6: Tự động phanh
            </button>
            <button
              type="button"
              className={`btn btn-compact ${activePreset === 'D4' ? 'btn-primary' : ''}`}
              aria-pressed={activePreset === 'D4'}
              onClick={() => {
                setDistance(3);
                setSpeed(10);
                setPedal(false);
              }}
            >
              D4: Kẹt xe bò chậm
            </button>
            <button
              type="button"
              className={`btn btn-compact ${activePreset === 'D2' ? 'btn-primary' : ''}`}
              aria-pressed={activePreset === 'D2'}
              onClick={() => {
                setDistance(22);
                setSpeed(60);
                setPedal(false);
              }}
            >
              D2: Đường thoáng nhanh
            </button>
            <button
              type="button"
              className={`btn btn-compact ${activePreset === 'D1' ? 'btn-primary' : ''}`}
              aria-pressed={activePreset === 'D1'}
              onClick={() => {
                setDistance(24);
                setSpeed(20);
                setPedal(true);
              }}
            >
              D1: Tài xế đạp gấp
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div>
              <div className="control-row" style={{ justifyContent: 'space-between' }}>
                <label htmlFor="s1-dist">
                  <strong>Điều kiện A:</strong> Khoảng cách vật cản (<span className="mono">d &lt; 10 m</span>)
                </label>
                <span className={`status-pill ${A === 1 ? 'is-brand' : ''}`}>
                  <span className="mono">{distance} m</span> (<span className="mono">A = {A}</span>)
                </span>
              </div>
              <input
                id="s1-dist"
                type="range"
                min={1}
                max={30}
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
              />
            </div>

            <div>
              <div className="control-row" style={{ justifyContent: 'space-between' }}>
                <label htmlFor="s1-speed">
                  <strong>Điều kiện B:</strong> Vận tốc xe (<span className="mono">v &gt; 30 km/h</span>)
                </label>
                <span className={`status-pill ${B === 1 ? 'is-brand' : ''}`}>
                  <span className="mono">{speed} km/h</span> (<span className="mono">B = {B}</span>)
                </span>
              </div>
              <input
                id="s1-speed"
                type="range"
                min={0}
                max={80}
                step={5}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              />
            </div>

            <div className="control-row" style={{ justifyContent: 'space-between' }}>
              <div>
                <strong>Điều kiện C:</strong> Tài xế đạp mạnh chân phanh
              </div>
              <button
                type="button"
                className={`btn ${pedal ? 'btn-danger' : ''}`}
                aria-pressed={pedal}
                onClick={() => setPedal((prev) => !prev)}
              >
                {pedal ? 'Đang đạp phanh (C = 1)' : 'Không đạp phanh (C = 0)'}
              </button>
            </div>
          </div>

          <div className="callout is-brand mono" style={{ textAlign: 'center', fontWeight: 700 }}>
            if ((d &lt; 10 &amp;&amp; v &gt; 30) || brake_pedal) &rarr; F = ({A} &and; {B}) &or; {C} = {F}
          </div>
        </section>
      </div>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <ClockCountdown size={20} weight="bold" />
              <span>Quy đổi bùng nổ chi phí: 2^N so với N+1</span>
            </h3>
            <span className="status-pill is-brand mono">N = {condN} điều kiện</span>
          </div>

          <div className="control-row">
            {[3, 10, 20, 30].map((presetN) => (
              <button
                key={presetN}
                type="button"
                className={`btn btn-compact ${condN === presetN ? 'btn-primary' : ''}`}
                onClick={() => setCondN(presetN)}
              >
                N = {presetN}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="s1-cond-n" style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              Kéo số lượng điều kiện nguyên tử N (giả định 1 ca chạy giả lập phần cứng HIL mất 10 giây, chạy 24/7):
            </label>
            <input
              id="s1-cond-n"
              type="range"
              min={3}
              max={30}
              value={condN}
              onChange={(e) => setCondN(Number(e.target.value))}
            />
          </div>

          <div className="metric-strip">
            <div className="metric-box">
              <span className="metric-label">Vét cạn MCC (2^N ca)</span>
              <span className="metric-value mono" style={{ color: 'var(--signal-danger)' }}>
                {mccCases.toLocaleString('vi-VN')} ca
              </span>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--signal-danger)' }}>
                {formatSimulationDuration(mccCases)}
              </span>
            </div>
            <div className="metric-box">
              <span className="metric-label">MC/DC tối thiểu (N+1 ca)</span>
              <span className="metric-value mono" style={{ color: 'var(--signal-safe)' }}>
                {mcdcCases} ca
              </span>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--signal-safe)' }}>
                {formatSimulationDuration(mcdcCases)}
              </span>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Warning size={20} weight="bold" />
              <span>Kiểm chứng bẫy đặt biến phụ thuộc (Slide I.4)</span>
            </h3>
          </div>

          <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            Thử đặt sai hai biến cùng đo tốc độ: <strong className="mono">X: v &gt; 60</strong> và{' '}
            <strong className="mono">Y: v &gt; 30</strong>. Kéo vận tốc <span className="mono">v</span> để xem liệu có tạo ra được tổ hợp <span className="mono">(1, 0)</span> không:
          </p>

          <div>
            <div className="control-row" style={{ justifyContent: 'space-between' }}>
              <label htmlFor="s1-trap-v">Vận tốc thử nghiệm</label>
              <span className="status-pill is-brand mono">
                v = {trapSpeed} km/h &rarr; (X, Y) = ({trapX}, {trapY})
              </span>
            </div>
            <input
              id="s1-trap-v"
              type="range"
              min={0}
              max={100}
              step={5}
              value={trapSpeed}
              onChange={(e) => setTrapSpeed(Number(e.target.value))}
            />
          </div>

          <div className="table-scroll">
            <table className="truth-table">
              <thead>
                <tr>
                  <th>(X, Y)</th>
                  <th>Điều kiện vận tốc</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                <tr className={trapX === 0 && trapY === 0 ? 'is-selected' : ''}>
                  <td className="mono">(0, 0)</td>
                  <td>v &le; 30 km/h (vd: 20 km/h)</td>
                  <td>
                    <span className="status-pill is-safe">
                      <CheckCircle size={14} weight="fill" /> Khả thi
                    </span>
                  </td>
                </tr>
                <tr className={trapX === 0 && trapY === 1 ? 'is-selected' : ''}>
                  <td className="mono">(0, 1)</td>
                  <td>30 &lt; v &le; 60 km/h (vd: 45 km/h)</td>
                  <td>
                    <span className="status-pill is-safe">
                      <CheckCircle size={14} weight="fill" /> Khả thi
                    </span>
                  </td>
                </tr>
                <tr className={trapX === 1 && trapY === 1 ? 'is-selected' : ''}>
                  <td className="mono">(1, 1)</td>
                  <td>v &gt; 60 km/h (vd: 70 km/h)</td>
                  <td>
                    <span className="status-pill is-safe">
                      <CheckCircle size={14} weight="fill" /> Khả thi
                    </span>
                  </td>
                </tr>
                <tr className="is-danger">
                  <td className="mono">
                    <strong>(1, 0)</strong>
                  </td>
                  <td>v &gt; 60 nhưng v &le; 30?</td>
                  <td>
                    <span className="status-pill is-danger">
                      <Warning size={14} weight="fill" /> Bất khả thi (tổ hợp ma)
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
