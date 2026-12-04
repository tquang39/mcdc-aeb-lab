import React, { useState } from 'react';
import { Gauge } from '@phosphor-icons/react';
import { AebTrackCanvas } from '../components/AebTrackCanvas';
import { AEB_SCENARIO } from '../engine/scenarios';
import type { Bit } from '../engine/types';

export const Stage1AebIntro: React.FC = () => {
  const [distance, setDistance] = useState(6);
  const [speed, setSpeed] = useState(50);
  const [pedal, setPedal] = useState(false);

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
    </div>
  );
};
