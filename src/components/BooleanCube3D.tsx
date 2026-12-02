import React, { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Cube, ArrowsClockwise } from '@phosphor-icons/react';
import type { BooleanScenario, ConditionKey, RowId } from '../engine/types';
import { evaluateTestSuite, findAllIndependencePairs, generateTruthTable } from '../engine/mcdcEngine';

gsap.registerPlugin(useGSAP);

interface BooleanCube3DProps {
  scenario: BooleanScenario;
  selectedRowIds: RowId[];
  onToggleRow?: (id: RowId) => void;
  compact?: boolean;
}

const CUBE_VERTICES: Record<RowId, [number, number, number]> = {
  D0: [-1, -1, -1],
  D1: [-1, -1, 1],
  D2: [-1, 1, -1],
  D3: [-1, 1, 1],
  D4: [1, -1, -1],
  D5: [1, -1, 1],
  D6: [1, 1, -1],
  D7: [1, 1, 1]
};

const ALL_EDGES: Array<[RowId, RowId, ConditionKey]> = [
  ['D0', 'D4', 'A'],
  ['D1', 'D5', 'A'],
  ['D2', 'D6', 'A'],
  ['D3', 'D7', 'A'],
  ['D0', 'D2', 'B'],
  ['D1', 'D3', 'B'],
  ['D4', 'D6', 'B'],
  ['D5', 'D7', 'B'],
  ['D0', 'D1', 'C'],
  ['D2', 'D3', 'C'],
  ['D4', 'D5', 'C'],
  ['D6', 'D7', 'C']
];

function projectPoint(
  [x, y, z]: [number, number, number],
  rotXDeg: number,
  rotYDeg: number,
  cx: number,
  cy: number,
  scale: number
) {
  const rx = (rotXDeg * Math.PI) / 180;
  const ry = (rotYDeg * Math.PI) / 180;

  // Rotate around Y (axis A-C horizontal)
  const x1 = x * Math.cos(ry) + z * Math.sin(ry);
  const z1 = -x * Math.sin(ry) + z * Math.cos(ry);

  // Rotate around X (axis B vertical)
  const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
  const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);

  const depth = 4.6;
  const factor = depth / (depth - z2);
  return {
    px: cx + x1 * scale * factor,
    py: cy - y2 * scale * factor,
    z: z2
  };
}

export const BooleanCube3D: React.FC<BooleanCube3DProps> = ({
  scenario,
  selectedRowIds,
  onToggleRow,
  compact = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [angles, setAngles] = useState({ rotX: 20, rotY: -34 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 20,
    origY: -34
  });

  const table = useMemo(() => generateTruthTable(scenario), [scenario]);
  const allPairs = useMemo(() => findAllIndependencePairs(scenario), [scenario]);
  const report = useMemo(
    () => evaluateTestSuite(scenario, selectedRowIds),
    [scenario, selectedRowIds]
  );

  const selectedSet = useMemo(() => new Set(selectedRowIds), [selectedRowIds]);

  const activeEdgeSet = useMemo(() => {
    const map = new Map<string, ConditionKey>();
    for (const key of ['A', 'B', 'C'] as ConditionKey[]) {
      for (const p of report.pairsByVar[key]) {
        const pairKey = [p.rowZero, p.rowOne].sort().join('-');
        map.set(pairKey, key);
      }
    }
    return map;
  }, [report]);

  const validFlipEdgeSet = useMemo(() => {
    const set = new Set<string>();
    for (const key of ['A', 'B', 'C'] as ConditionKey[]) {
      for (const p of allPairs[key]) {
        set.add([p.rowZero, p.rowOne].sort().join('-'));
      }
    }
    return set;
  }, [allPairs]);

  const { contextSafe } = useGSAP({ scope: containerRef });

  const animateToView = contextSafe((targetX: number, targetY: number) => {
    const proxy = { ...angles };
    gsap.to(proxy, {
      rotX: targetX,
      rotY: targetY,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => setAngles({ rotX: proxy.rotX, rotY: proxy.rotY })
    });
  });

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: angles.rotX,
      origY: angles.rotY
    };
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setAngles({
      rotX: Math.max(-75, Math.min(75, dragRef.current.origX + dy * 0.45)),
      rotY: dragRef.current.origY + dx * 0.55
    });
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const width = 420;
  const height = compact ? 270 : 320;
  const scale = compact ? 74 : 88;
  const cx = width / 2;
  const cy = height / 2;

  const projected = useMemo(() => {
    const out = {} as Record<RowId, { px: number; py: number; z: number }>;
    (Object.keys(CUBE_VERTICES) as RowId[]).forEach((id) => {
      out[id] = projectPoint(CUBE_VERTICES[id], angles.rotX, angles.rotY, cx, cy, scale);
    });
    return out;
  }, [angles, cx, cy, scale]);

  const sortedNodes = useMemo(() => {
    return [...table].sort((a, b) => projected[a.id].z - projected[b.id].z);
  }, [table, projected]);

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <div className="panel-header">
        <div className="panel-title">
          <Cube size={20} weight="bold" />
          <span>Không gian 3D {`{0,1}³`}</span>
        </div>
        <div className="control-row">
          <button
            type="button"
            className="btn btn-compact"
            onClick={() => animateToView(20, -34)}
            title="Đặt lại góc nhìn khối lập phương 3D"
          >
            <ArrowsClockwise size={15} />
            <span>Góc chuẩn</span>
          </button>
          <button type="button" className="btn btn-compact" onClick={() => animateToView(12, -8)}>
            Trục A
          </button>
          <button type="button" className="btn btn-compact" onClick={() => animateToView(6, -86)}>
            Trục B-C
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="img"
        aria-label="Khối lập phương Boolean 3D 8 đỉnh D0 đến D7 — kéo chuột để xoay"
        style={{
          width: '100%',
          height: 'auto',
          cursor: 'grab',
          touchAction: 'none',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-elevated)'
        }}
      >
        {/* Edges */}
        {ALL_EDGES.map(([u, v, axis]) => {
          const p1 = projected[u];
          const p2 = projected[v];
          const pairKey = [u, v].sort().join('-');
          const activeVar = activeEdgeSet.get(pairKey);
          const isValidFlip = validFlipEdgeSet.has(pairKey);

          let stroke = 'var(--border-subtle)';
          let strokeWidth = 1.3;
          let dashArray: string | undefined = '4 4';

          if (activeVar) {
            stroke =
              activeVar === 'A'
                ? 'var(--brand-primary)'
                : activeVar === 'B'
                  ? 'var(--signal-safe)'
                  : 'var(--signal-danger)';
            strokeWidth = 4;
            dashArray = undefined;
          } else if (isValidFlip) {
            stroke = 'var(--border-strong)';
            strokeWidth = 1.8;
            dashArray = undefined;
          }

          return (
            <g key={pairKey}>
              <line
                x1={p1.px}
                y1={p1.py}
                x2={p2.px}
                y2={p2.py}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
              />
              {activeVar && (
                <g transform={`translate(${(p1.px + p2.px) / 2}, ${(p1.py + p2.py) / 2})`}>
                  <circle r="10" fill="var(--bg-surface)" stroke={stroke} strokeWidth="1.5" />
                  <text
                    y="4"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                    fill={stroke}
                  >
                    {axis}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Vertices sorted back-to-front */}
        {sortedNodes.map((row) => {
          const { px, py } = projected[row.id];
          const isSelected = selectedSet.has(row.id);
          const fill = isSelected
            ? row.F === 1
              ? 'var(--signal-safe)'
              : 'var(--signal-danger)'
            : 'var(--bg-surface)';
          const stroke = isSelected
            ? row.F === 1
              ? 'var(--signal-safe)'
              : 'var(--signal-danger)'
            : row.F === 1
              ? 'var(--brand-primary)'
              : 'var(--border-strong)';
          const textFill = isSelected ? 'var(--ink-on-brand)' : 'var(--ink-primary)';

          return (
            <g
              key={row.id}
              transform={`translate(${px}, ${py})`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleRow?.(row.id);
              }}
              style={{ cursor: onToggleRow ? 'pointer' : 'inherit' }}
            >
              <circle r={isSelected ? 18 : 14} fill={fill} stroke={stroke} strokeWidth={isSelected ? 2.5 : 1.5} />
              <text
                y="4"
                textAnchor="middle"
                fontSize={isSelected ? '11.5' : '10.5'}
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill={textFill}
              >
                {row.id}
              </text>
              <text
                y={isSelected ? 30 : 25}
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fill="var(--ink-secondary)"
              >
                {row.A}
                {row.B}
                {row.C}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="control-row" style={{ justifyContent: 'space-between', fontSize: '0.82rem' }}>
        <span style={{ color: 'var(--ink-secondary)' }}>
          Kéo chuột để xoay khối 3D. Đỉnh đỏ: <span className="mono">F=0</span>, đỉnh xanh: <span className="mono">F=1</span>.
        </span>
        <span className={`status-pill ${report.mcdcPassed && report.isMinimal ? 'is-safe' : 'is-brand'}`}>
          {selectedRowIds.length} đỉnh, {report.componentCount} thành phần liên thông
        </span>
      </div>
    </div>
  );
};
