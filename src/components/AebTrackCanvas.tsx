import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Play,
  ArrowCounterClockwise,
  WarningOctagon,
  CheckCircle,
  CarSimple
} from '@phosphor-icons/react';
import type { Bit } from '../engine/types';

gsap.registerPlugin(useGSAP);

interface AebTrackCanvasProps {
  distanceMeters: number;
  speedKmh: number;
  pedalPressed: boolean;
  expectedOutput: Bit;
  actualOutput: Bit;
  faultLabel?: string;
  compact?: boolean;
}

type SimOutcome = 'idle' | 'safe-stop' | 'safe-cruise' | 'false-brake' | 'crash';

export const AebTrackCanvas: React.FC<AebTrackCanvasProps> = ({
  distanceMeters,
  speedKmh,
  pedalPressed,
  expectedOutput,
  actualOutput,
  faultLabel,
  compact = false
}) => {
  const scopeRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const targetRef = useRef<SVGGElement>(null);
  const brakeLightRef = useRef<SVGRectElement>(null);
  const radarGroupRef = useRef<SVGGElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const [outcome, setOutcome] = useState<SimOutcome>('idle');

  const A: Bit = distanceMeters < 10 ? 1 : 0;
  const B: Bit = speedKmh > 30 ? 1 : 0;
  const C: Bit = pedalPressed ? 1 : 0;

  // Map 1m..30m to visual obstacle gap on SVG road (total viewBox 760x210)
  const carStartX = 56;
  const obstacleX = Math.min(650, Math.max(290, 260 + distanceMeters * 13));

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (radarGroupRef.current) {
          gsap.fromTo(
            '.radar-wave',
            { scale: 0.75, autoAlpha: 0.9 },
            {
              scale: 1.25,
              autoAlpha: 0,
              duration: 1.1,
              stagger: 0.25,
              repeat: -1,
              ease: 'power1.out',
              transformOrigin: 'left center'
            }
          );
        }
      });
    },
    { scope: scopeRef }
  );

  const handleReset = contextSafe(() => {
    tlRef.current?.kill();
    setOutcome('idle');
    gsap.set(carRef.current, { x: 0, rotation: 0, transformOrigin: 'center bottom' });
    gsap.set(targetRef.current, { x: 0, y: 0, rotation: 0, transformOrigin: 'center bottom' });
    gsap.set(brakeLightRef.current, { autoAlpha: 0.2 });
  });

  const handleRun = contextSafe(() => {
    tlRef.current?.kill();
    gsap.set(carRef.current, { x: 0, rotation: 0, transformOrigin: 'center bottom' });
    gsap.set(targetRef.current, { x: 0, y: 0, rotation: 0, transformOrigin: 'center bottom' });
    gsap.set(brakeLightRef.current, { autoAlpha: 0.2 });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const carFrontOffset = 148;
    const safeStopX = Math.max(40, obstacleX - carStartX - carFrontOffset - 22);
    const crashContactX = Math.max(60, obstacleX - carStartX - carFrontOffset + 14);
    const isDangerClose = A === 1 && B === 1;

    let nextOutcome: SimOutcome = 'safe-cruise';
    if (actualOutput === 0 && isDangerClose) {
      nextOutcome = 'crash';
    } else if (actualOutput === 1 && expectedOutput === 0 && !pedalPressed) {
      nextOutcome = 'false-brake';
    } else if (actualOutput === 1) {
      nextOutcome = 'safe-stop';
    }

    if (reduceMotion) {
      if (nextOutcome === 'crash') {
        gsap.set(carRef.current, { x: crashContactX });
        gsap.set(targetRef.current, { x: 58, y: -10, rotation: 24 });
      } else if (nextOutcome === 'safe-stop' || nextOutcome === 'false-brake') {
        gsap.set(carRef.current, { x: safeStopX * 0.72 });
        gsap.set(brakeLightRef.current, { autoAlpha: 1 });
      } else {
        gsap.set(carRef.current, { x: Math.min(safeStopX * 0.55, 180) });
      }
      setOutcome(nextOutcome);
      return;
    }

    const durFactor = Math.max(0.55, 1.25 - speedKmh / 110);
    const tl = gsap.timeline({
      onComplete: () => setOutcome(nextOutcome)
    });
    tlRef.current = tl;

    if (nextOutcome === 'crash') {
      tl.to(carRef.current, {
        x: crashContactX,
        duration: durFactor,
        ease: 'power1.in'
      })
        .to(
          targetRef.current,
          {
            x: 68,
            y: -14,
            rotation: 28,
            duration: 0.45,
            ease: 'power2.out'
          },
          '-=0.05'
        )
        .to(carRef.current, { x: crashContactX + 10, duration: 0.2, ease: 'power2.out' }, '<');
    } else if (nextOutcome === 'safe-stop' || nextOutcome === 'false-brake') {
      const stopTarget = nextOutcome === 'false-brake' ? Math.min(140, safeStopX * 0.55) : safeStopX;
      tl.to(carRef.current, {
        x: stopTarget * 0.55,
        duration: durFactor * 0.55,
        ease: 'none'
      })
        .to(brakeLightRef.current, { autoAlpha: 1, duration: 0.12 }, '>-0.08')
        .to(carRef.current, {
          x: stopTarget,
          rotation: 1.8,
          duration: 0.48,
          ease: 'power3.out'
        })
        .to(carRef.current, { rotation: 0, duration: 0.22, ease: 'power2.out' });
    } else {
      tl.to(carRef.current, {
        x: Math.min(165, safeStopX * 0.55),
        duration: durFactor,
        ease: 'power1.inOut'
      });
    }
  });

  const renderOutcomeCallout = () => {
    if (outcome === 'idle') {
      return (
        <div className="callout is-brand">
          <span>
            Trạng thái hiện tại: <strong className="mono">A={A}, B={B}, C={C}</strong> cho ra{' '}
            <strong className="mono">F = {actualOutput}</strong>{' '}
            ({actualOutput === 1 ? 'Kích hoạt phanh' : 'Không phanh'}). Bấm &ldquo;Chạy mô phỏng&rdquo; để quan sát xe.
          </span>
        </div>
      );
    }
    if (outcome === 'crash') {
      return (
        <div className="callout is-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <WarningOctagon size={20} weight="fill" />
          <span>
            <strong>Va chạm vật cản!</strong> Xe chạy {speedKmh} km/h với vật cản cách {distanceMeters} m nhưng hệ thống xuất{' '}
            <strong className="mono">F = 0</strong>
            {faultLabel ? ` do lỗi: ${faultLabel}` : ''}.
          </span>
        </div>
      );
    }
    if (outcome === 'false-brake') {
      return (
        <div className="callout is-warn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <WarningOctagon size={20} weight="fill" />
          <span>
            <strong>Phanh nhầm ngoài ý muốn!</strong> Không đủ điều kiện phanh tự động nhưng code lỗi vẫn kích hoạt{' '}
            <strong className="mono">F&apos; = 1</strong> gây khựng xe đột ngột giữa đường.
          </span>
        </div>
      );
    }
    if (outcome === 'safe-stop') {
      return (
        <div className="callout is-safe" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle size={20} weight="fill" />
          <span>
            <strong>Phanh dừng an toàn!</strong> Đèn phanh bật sáng, xe dừng kịp thời trước vật cản (
            <strong className="mono">F = 1</strong>).
          </span>
        </div>
      );
    }
    return (
      <div className="callout is-safe" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <CheckCircle size={20} weight="fill" />
        <span>
          <strong>Di chuyển bình thường (<span className="mono">F = 0</span>):</strong> Không phanh nhầm khi chưa đủ điều kiện kích hoạt.
        </span>
      </div>
    );
  };

  return (
    <div ref={scopeRef} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <div className="panel-header">
        <div className="panel-title">
          <CarSimple size={20} weight="bold" />
          <span>Đường thử Phanh khẩn cấp AEB</span>
        </div>
        <div className="control-row">
          <button type="button" className="btn btn-primary btn-compact" onClick={handleRun}>
            <Play size={16} weight="fill" />
            <span>Chạy mô phỏng</span>
          </button>
          <button type="button" className="btn btn-compact" onClick={handleReset}>
            <ArrowCounterClockwise size={16} />
            <span>Đặt lại</span>
          </button>
        </div>
      </div>

      <svg
        viewBox={compact ? '0 0 760 175' : '0 0 760 205'}
        role="img"
        aria-label="Mô phỏng đường thử xe phanh khẩn cấp AEB"
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-elevated)'
        }}
      >
        {/* Sky / Track backdrop */}
        <rect x="0" y="0" width="760" height={compact ? 115 : 135} fill="var(--bg-elevated)" />
        {/* Distance scale line */}
        <line x1="204" y1="54" x2={obstacleX} y2="54" stroke="var(--brand-primary)" strokeWidth="1.5" strokeDasharray="4 4" />
        <rect x={(204 + obstacleX) / 2 - 42} y="41" width="84" height="22" rx="4" fill="var(--brand-soft)" stroke="var(--brand-border)" />
        <text
          x={(204 + obstacleX) / 2}
          y="56"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fontFamily="var(--font-mono)"
          fill="var(--brand-primary)"
        >
          d = {distanceMeters} m
        </text>

        {/* Speed & Pedal HUD badges */}
        <rect x="16" y="10" width="126" height="26" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
        <text x="26" y="27" fontSize="12" fontWeight="700" fontFamily="var(--font-mono)" fill="var(--ink-primary)">
          v = {speedKmh} km/h
        </text>
        <rect
          x="150"
          y="10"
          width="118"
          height="26"
          rx="6"
          fill={pedalPressed ? 'var(--signal-danger-bg)' : 'var(--bg-surface)'}
          stroke={pedalPressed ? 'var(--signal-danger-border)' : 'var(--border-subtle)'}
        />
        <text
          x="160"
          y="27"
          fontSize="12"
          fontWeight="600"
          fill={pedalPressed ? 'var(--signal-danger)' : 'var(--ink-secondary)'}
        >
          {pedalPressed ? 'C=1 Đạp phanh' : 'C=0 Không đạp'}
        </text>

        {/* Asphalt road */}
        <rect x="0" y={compact ? 115 : 135} width="760" height={compact ? 60 : 70} fill="var(--bg-road)" />
        <line
          x1="0"
          y1={compact ? 145 : 170}
          x2="760"
          y2={compact ? 145 : 170}
          stroke="var(--bg-road-stripe)"
          strokeWidth="3"
          strokeDasharray="24 18"
        />

        {/* Foam Target (Euro NCAP style obstacle): outer g anchors static position, inner g animated by GSAP */}
        <g transform={`translate(${obstacleX}, ${compact ? 68 : 88})`}>
          <g ref={targetRef}>
            <rect x="0" y="0" width="38" height="47" rx="4" fill="var(--signal-danger)" />
            <rect x="5" y="7" width="28" height="10" rx="2" fill="var(--ink-on-brand)" opacity="0.88" />
            <text
              x="19"
              y="38"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="var(--ink-on-brand)"
            >
              Vật cản
            </text>
          </g>
        </g>

        {/* Sedan car: outer g anchors start X, inner g animated by GSAP */}
        <g transform={`translate(${carStartX}, ${compact ? 62 : 82})`}>
          <g ref={carRef}>
          {/* Radar cone */}
          <g ref={radarGroupRef} transform="translate(148, 28)">
            <path
              className="radar-wave"
              d="M 0 -10 Q 16 0 0 10"
              fill="none"
              stroke={A === 1 ? 'var(--signal-danger)' : 'var(--brand-primary)'}
              strokeWidth="2.5"
            />
            <path
              className="radar-wave"
              d="M 10 -15 Q 30 0 10 15"
              fill="none"
              stroke={A === 1 ? 'var(--signal-danger)' : 'var(--brand-primary)'}
              strokeWidth="2"
            />
          </g>
          {/* Body */}
          <path
            d="M 10 22 L 28 22 L 48 4 L 106 4 L 128 22 L 146 25 Q 152 26 152 34 L 152 44 L 6 44 L 6 30 Q 6 22 10 22 Z"
            fill="var(--brand-primary)"
          />
          {/* Windows */}
          <path d="M 35 20 L 51 8 L 76 8 L 76 20 Z" fill="var(--brand-soft)" />
          <path d="M 82 20 L 82 8 L 103 8 L 120 20 Z" fill="var(--brand-soft)" />
          {/* Brake light */}
          <rect
            ref={brakeLightRef}
            x="4"
            y="26"
            width="8"
            height="10"
            rx="2"
            fill="var(--signal-danger)"
            opacity="0.2"
          />
          {/* Headlight */}
          <rect x="145" y="27" width="7" height="7" rx="2" fill="var(--signal-warn-bg)" />
          {/* Wheels */}
          <circle cx="38" cy="45" r="12" fill="var(--ink-primary)" />
          <circle cx="38" cy="45" r="5" fill="var(--bg-muted)" />
          <circle cx="120" cy="45" r="12" fill="var(--ink-primary)" />
          <circle cx="120" cy="45" r="5" fill="var(--bg-muted)" />
          </g>
        </g>
      </svg>

      {renderOutcomeCallout()}
    </div>
  );
};
