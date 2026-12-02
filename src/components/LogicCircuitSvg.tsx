import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { Bit } from '../engine/types';

gsap.registerPlugin(useGSAP);

interface LogicCircuitSvgProps {
  A: Bit;
  B: Bit;
  C: Bit;
  cutWire?: 'none' | 'A' | 'B';
}

export const LogicCircuitSvg: React.FC<LogicCircuitSvgProps> = ({
  A,
  B,
  C,
  cutWire = 'none'
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  const effectiveA: Bit = cutWire === 'A' ? 0 : A;
  const effectiveB: Bit = cutWire === 'B' ? 0 : B;
  const andOut: Bit = effectiveA === 1 && effectiveB === 1 ? 1 : 0;
  const finalF: Bit = andOut === 1 || C === 1 ? 1 : 0;

  const isAndMaskedByC = C === 1;
  const isAMaskedByB = effectiveB === 0;
  const isBMaskedByA = effectiveA === 0;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('.wire-pulse', {
          strokeDashoffset: -24,
          duration: 0.75,
          repeat: -1,
          ease: 'none'
        });
      });
    },
    { scope: svgRef }
  );

  const wireStroke = (active: boolean, isDangerBranch = false) => {
    if (!active) return 'var(--signal-wire-off)';
    return isDangerBranch ? 'var(--signal-danger)' : 'var(--brand-primary)';
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 720 250"
      role="img"
      aria-label="Sơ đồ cổng logic AND và OR của biểu thức F = (A và B) hoặc C"
      style={{
        width: '100%',
        height: 'auto',
        backgroundColor: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)'
      }}
    >
      {/* Input A */}
      <g opacity={isAndMaskedByC || isAMaskedByB ? 0.55 : 1}>
        <rect
          x="20"
          y="26"
          width="138"
          height="42"
          rx="8"
          fill={effectiveA === 1 ? 'var(--brand-soft)' : 'var(--bg-surface)'}
          stroke={effectiveA === 1 ? 'var(--brand-primary)' : 'var(--border-strong)'}
          strokeWidth="1.5"
        />
        <text x="34" y="45" fontSize="13" fontWeight="700" fill="var(--ink-primary)">
          A: Vật cản ({cutWire === 'A' ? 'Đứt -> 0' : A})
        </text>
        <text x="34" y="61" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
          d &lt; 10 m
        </text>
      </g>

      {/* Wire A -> AND */}
      <path
        d="M 158 47 L 235 47 L 235 72 L 270 72"
        fill="none"
        stroke={wireStroke(effectiveA === 1)}
        strokeWidth="3.5"
        opacity={isAndMaskedByC ? 0.4 : 1}
      />
      {effectiveA === 1 && (
        <path
          className="wire-pulse"
          d="M 158 47 L 235 47 L 235 72 L 270 72"
          fill="none"
          stroke="var(--ink-on-brand)"
          strokeWidth="2"
          strokeDasharray="6 18"
          opacity={isAndMaskedByC ? 0.25 : 0.85}
        />
      )}
      {cutWire === 'A' && (
        <g transform="translate(205, 35)">
          <rect x="-12" y="0" width="24" height="24" rx="4" fill="var(--signal-danger-bg)" stroke="var(--signal-danger)" />
          <line x1="-6" y1="6" x2="6" y2="18" stroke="var(--signal-danger)" strokeWidth="2.5" />
          <line x1="6" y1="6" x2="-6" y2="18" stroke="var(--signal-danger)" strokeWidth="2.5" />
        </g>
      )}

      {/* Input B */}
      <g opacity={isAndMaskedByC || isBMaskedByA ? 0.55 : 1}>
        <rect
          x="20"
          y="96"
          width="138"
          height="42"
          rx="8"
          fill={effectiveB === 1 ? 'var(--brand-soft)' : 'var(--bg-surface)'}
          stroke={effectiveB === 1 ? 'var(--brand-primary)' : 'var(--border-strong)'}
          strokeWidth="1.5"
        />
        <text x="34" y="115" fontSize="13" fontWeight="700" fill="var(--ink-primary)">
          B: Tốc độ ({cutWire === 'B' ? 'Đứt -> 0' : B})
        </text>
        <text x="34" y="131" fontSize="11" fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
          v &gt; 30 km/h
        </text>
      </g>

      {/* Wire B -> AND */}
      <path
        d="M 158 117 L 235 117 L 235 96 L 270 96"
        fill="none"
        stroke={wireStroke(effectiveB === 1)}
        strokeWidth="3.5"
        opacity={isAndMaskedByC ? 0.4 : 1}
      />
      {effectiveB === 1 && (
        <path
          className="wire-pulse"
          d="M 158 117 L 235 117 L 235 96 L 270 96"
          fill="none"
          stroke="var(--ink-on-brand)"
          strokeWidth="2"
          strokeDasharray="6 18"
          opacity={isAndMaskedByC ? 0.25 : 0.85}
        />
      )}
      {cutWire === 'B' && (
        <g transform="translate(205, 105)">
          <rect x="-12" y="0" width="24" height="24" rx="4" fill="var(--signal-danger-bg)" stroke="var(--signal-danger)" />
          <line x1="-6" y1="6" x2="6" y2="18" stroke="var(--signal-danger)" strokeWidth="2.5" />
          <line x1="6" y1="6" x2="-6" y2="18" stroke="var(--signal-danger)" strokeWidth="2.5" />
        </g>
      )}

      {/* AND Gate */}
      <g opacity={isAndMaskedByC ? 0.48 : 1}>
        <rect
          x="270"
          y="54"
          width="88"
          height="58"
          rx="10"
          fill={andOut === 1 ? 'var(--brand-soft)' : 'var(--bg-surface)'}
          stroke={andOut === 1 ? 'var(--brand-primary)' : 'var(--border-strong)'}
          strokeWidth="2"
        />
        <text x="314" y="80" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--brand-primary)">
          AND (∧)
        </text>
        <text
          x="314"
          y="99"
          textAnchor="middle"
          fontSize="12"
          fontFamily="var(--font-mono)"
          fontWeight="700"
          fill="var(--ink-primary)"
        >
          A∧B = {andOut}
        </text>
      </g>

      {/* Wire AND -> OR */}
      <path
        d="M 358 83 L 410 83 L 410 118 L 450 118"
        fill="none"
        stroke={wireStroke(andOut === 1)}
        strokeWidth="3.5"
        opacity={isAndMaskedByC ? 0.45 : 1}
      />
      {andOut === 1 && (
        <path
          className="wire-pulse"
          d="M 358 83 L 410 83 L 410 118 L 450 118"
          fill="none"
          stroke="var(--ink-on-brand)"
          strokeWidth="2"
          strokeDasharray="6 18"
        />
      )}

      {/* Input C */}
      <g>
        <rect
          x="20"
          y="174"
          width="138"
          height="46"
          rx="8"
          fill={C === 1 ? 'var(--signal-danger-bg)' : 'var(--bg-surface)'}
          stroke={C === 1 ? 'var(--signal-danger)' : 'var(--border-strong)'}
          strokeWidth="1.5"
        />
        <text
          x="34"
          y="194"
          fontSize="13"
          fontWeight="700"
          fill={C === 1 ? 'var(--signal-danger)' : 'var(--ink-primary)'}
        >
          C: Đạp phanh ({C})
        </text>
        <text x="34" y="211" fontSize="11" fill="var(--ink-secondary)">
          Ưu tiên tài xế
        </text>
      </g>

      {/* Wire C -> OR */}
      <path
        d="M 158 197 L 410 197 L 410 144 L 450 144"
        fill="none"
        stroke={wireStroke(C === 1, true)}
        strokeWidth="3.5"
      />
      {C === 1 && (
        <path
          className="wire-pulse"
          d="M 158 197 L 410 197 L 410 144 L 450 144"
          fill="none"
          stroke="var(--ink-on-brand)"
          strokeWidth="2"
          strokeDasharray="6 18"
        />
      )}

      {/* Masking indicator badge */}
      {isAndMaskedByC && (
        <g transform="translate(230, 152)">
          <rect
            x="0"
            y="0"
            width="164"
            height="26"
            rx="6"
            fill="var(--signal-warn-bg)"
            stroke="var(--signal-warn-border)"
          />
          <text x="82" y="17" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--signal-warn)">
            C=1 đang che lấp cụm A∧B
          </text>
        </g>
      )}
      {!isAndMaskedByC && (isAMaskedByB || isBMaskedByA) && (
        <g transform="translate(178, 146)">
          <rect
            x="0"
            y="0"
            width="202"
            height="24"
            rx="6"
            fill="var(--signal-warn-bg)"
            stroke="var(--signal-warn-border)"
          />
          <text x="101" y="16" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--signal-warn)">
            {effectiveA === 0 && effectiveB === 0
              ? 'Cả A=0, B=0 tự khóa nhau trong ∧'
              : effectiveB === 0
                ? 'B=0 đang che lấp biến A'
                : 'A=0 đang che lấp biến B'}
          </text>
        </g>
      )}

      {/* OR Gate */}
      <rect
        x="450"
        y="102"
        width="88"
        height="58"
        rx="10"
        fill={finalF === 1 ? 'var(--signal-safe-bg)' : 'var(--bg-surface)'}
        stroke={finalF === 1 ? 'var(--signal-safe)' : 'var(--border-strong)'}
        strokeWidth="2"
      />
      <text
        x="494"
        y="128"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill={finalF === 1 ? 'var(--signal-safe)' : 'var(--ink-primary)'}
      >
        OR (∨)
      </text>
      <text
        x="494"
        y="147"
        textAnchor="middle"
        fontSize="12"
        fontFamily="var(--font-mono)"
        fontWeight="700"
        fill="var(--ink-primary)"
      >
        F = {finalF}
      </text>

      {/* Wire OR -> Output */}
      <path
        d="M 538 131 L 578 131"
        fill="none"
        stroke={finalF === 1 ? 'var(--signal-safe)' : 'var(--signal-wire-off)'}
        strokeWidth="4"
      />

      {/* Output F */}
      <rect
        x="578"
        y="102"
        width="124"
        height="58"
        rx="10"
        fill={finalF === 1 ? 'var(--signal-safe-bg)' : 'var(--bg-surface)'}
        stroke={finalF === 1 ? 'var(--signal-safe)' : 'var(--border-strong)'}
        strokeWidth="2"
      />
      <text
        x="640"
        y="126"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill={finalF === 1 ? 'var(--signal-safe)' : 'var(--ink-primary)'}
      >
        F = {finalF}
      </text>
      <text x="640" y="146" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-secondary)">
        {finalF === 1 ? 'Kích hoạt phanh' : 'Không phanh'}
      </text>
    </svg>
  );
};
