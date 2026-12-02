import React, { useMemo, useState } from 'react';
import { Table, Funnel, CheckCircle, Warning } from '@phosphor-icons/react';
import { BooleanCube3D } from '../components/BooleanCube3D';
import { evaluateTestSuite, generateTruthTable } from '../engine/mcdcEngine';
import { AEB_SCENARIO } from '../engine/scenarios';
import type { RowId } from '../engine/types';

type WalkthroughStep =
  | 'all'
  | 'pair_a'
  | 'pair_b'
  | 'pair_c'
  | 'opt_1'
  | 'opt_2'
  | 'trap_5';

const STEP_CONFIG: Record<
  WalkthroughStep,
  { label: string; rows: RowId[]; explanation: string }
> = {
  all: {
    label: '1. Bảng đầy đủ 8 dòng',
    rows: ['D2', 'D4', 'D5', 'D6'],
    explanation: 'Phân nhóm: F0 = {D0, D2, D4} (Không phanh) và F1 = {D1, D3, D5, D6, D7} (Kích hoạt phanh).'
  },
  pair_a: {
    label: '2a. Tìm cặp A (Khóa C=0, B=1)',
    rows: ['D2', 'D6'],
    explanation: 'Khóa C=0 để không bị che lấp, giữ B=1 để cô lập A trong (A∧B). Lộ diện cặp duy nhất của A: (D2, D6).'
  },
  pair_b: {
    label: '2b. Tìm cặp B (Khóa C=0, A=1)',
    rows: ['D4', 'D6'],
    explanation: 'Khóa C=0, giữ A=1 để cô lập B. Lộ diện cặp duy nhất của B: (D4, D6) — tái sử dụng chung dòng D6 với cặp A!'
  },
  pair_c: {
    label: '2c. 3 ứng viên của C (A∧B = 0)',
    rows: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5'],
    explanation: 'Để C quyết định F, cần A∧B = 0 nên có 3 cặp ứng viên: (D0,D1), (D2,D3), (D4,D5). Chọn cặp nào sẽ quyết định số ca cuối cùng.'
  },
  opt_1: {
    label: '3a. Gộp tối ưu Cách 1 (4 ca)',
    rows: ['D2', 'D4', 'D5', 'D6'],
    explanation: 'Chọn cặp C = (D4, D5) tái sử dụng D4. Thu được cây liên thông 4 đỉnh D2–D6–D4–D5 đạt chuẩn cận dưới N+1 = 4.'
  },
  opt_2: {
    label: '3b. Gộp tối ưu Cách 2 (4 ca)',
    rows: ['D2', 'D3', 'D4', 'D6'],
    explanation: 'Phương án tương đương: chọn cặp C = (D2, D3) tái sử dụng D2. Vẫn tạo 1 cây liên thông 4 đỉnh D3–D2–D6–D4.'
  },
  trap_5: {
    label: '3c. Thử Bẫy 5 ca',
    rows: ['D0', 'D1', 'D2', 'D4', 'D6'],
    explanation: 'Nếu chọn cặp C = (D0, D1) không giao với {D2, D4, D6}, đồ thị tách thành 2 mảnh rời (k = 2) khiến số đỉnh tăng lên |V| = 3 + 2 = 5 ca.'
  }
};

export const Stage3TruthCube: React.FC = () => {
  const [step, setStep] = useState<WalkthroughStep>('opt_1');
  const [selectedIds, setSelectedIds] = useState<RowId[]>(['D2', 'D4', 'D5', 'D6']);

  const table = useMemo(() => generateTruthTable(AEB_SCENARIO), []);
  const report = useMemo(() => evaluateTestSuite(AEB_SCENARIO, selectedIds), [selectedIds]);

  const applyStep = (nextStep: WalkthroughStep) => {
    setStep(nextStep);
    setSelectedIds(STEP_CONFIG[nextStep].rows);
  };

  const toggleRow = (id: RowId) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isRowHighlighted = (id: RowId, A: number, B: number, C: number) => {
    if (step === 'pair_a') return B === 1 && C === 0;
    if (step === 'pair_b') return A === 1 && C === 0;
    if (step === 'pair_c') return !(A === 1 && B === 1);
    return selectedIds.includes(id);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <Funnel size={20} weight="bold" />
            <span>Quy trình 4 bước lọc bảng chân trị &amp; Gộp bộ test tối thiểu</span>
          </h2>
          <div className="control-row">
            <span className={`status-pill ${report.dcPassed ? 'is-safe' : ''}`}>
              DC: {report.dcPassed ? '100%' : 'Chưa đạt'}
            </span>
            <span className={`status-pill ${report.ccPassed ? 'is-safe' : ''}`}>
              CC: {report.ccPassed ? '100%' : 'Chưa đạt'}
            </span>
            <span
              className={`status-pill ${
                report.mcdcPassed
                  ? report.isMinimal
                    ? 'is-safe'
                    : 'is-warn'
                  : 'is-danger'
              }`}
            >
              MC/DC: {report.mcdcPercent}% ({report.coveredVarsCount}/3 biến)
            </span>
          </div>
        </div>

        <div className="control-row">
          {(Object.keys(STEP_CONFIG) as WalkthroughStep[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`btn btn-compact ${step === key ? 'btn-primary' : ''}`}
              onClick={() => applyStep(key)}
            >
              {STEP_CONFIG[key].label}
            </button>
          ))}
        </div>

        <div className="callout is-brand">{STEP_CONFIG[step].explanation}</div>
      </section>

      <div className="grid-2-weighted">
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Table size={20} weight="bold" />
              <span>Bảng chân trị 8 dòng (bấm từng dòng để bật/tắt tự do)</span>
            </h3>
            <span className="mono" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              Đang chọn: {selectedIds.length} ca
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="truth-table">
              <thead>
                <tr>
                  <th>Chọn</th>
                  <th>Dòng</th>
                  <th>A</th>
                  <th>B</th>
                  <th>C</th>
                  <th>A&and;B</th>
                  <th>F</th>
                  <th>Trạng thái AEB</th>
                </tr>
              </thead>
              <tbody>
                {table.map((row) => {
                  const selected = selectedIds.includes(row.id);
                  const visible = isRowHighlighted(row.id, row.A, row.B, row.C);
                  return (
                    <tr
                      key={row.id}
                      onClick={() => toggleRow(row.id)}
                      className={`${selected ? 'is-selected' : ''} ${!visible ? 'is-dimmed' : ''}`}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => {}}
                          aria-label={`Chọn dòng ${row.id}`}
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
                      <td style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{row.meaning}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <BooleanCube3D
            scenario={AEB_SCENARIO}
            selectedRowIds={selectedIds}
            onToggleRow={toggleRow}
          />

          <div className="metric-strip">
            {(['A', 'B', 'C'] as const).map((variable) => {
              const pairs = report.pairsByVar[variable];
              return (
                <div key={variable} className="metric-box">
                  <span className="metric-label">Cặp độc lập của {variable}</span>
                  {pairs.length > 0 ? (
                    <span className="metric-value mono" style={{ fontSize: '1rem', color: 'var(--signal-safe)' }}>
                      {pairs.map((p) => `(${p.rowZero}, ${p.rowOne})`).join(' ')}
                    </span>
                  ) : (
                    <span className="metric-value" style={{ fontSize: '0.95rem', color: 'var(--signal-danger)' }}>
                      Chưa có cặp
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className={`callout ${report.isMinimal ? 'is-safe' : report.mcdcPassed ? 'is-warn' : ''}`}>
            {report.isMinimal ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle size={18} weight="fill" />
                <span>
                  Đạt chuẩn cận dưới <strong>|V| = |E| + k = 3 + 1 = 4 ca</strong> (1 cây liên thông).
                </span>
              </span>
            ) : report.isRedundantMcdc ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Warning size={18} weight="fill" />
                <span>
                  Đạt 100% MC/DC nhưng bị dư ca: <strong>{selectedIds.length} đỉnh</strong> với{' '}
                  <strong>k = {report.componentCount}</strong> thành phần liên thông.
                </span>
              </span>
            ) : (
              <span>
                Hãy chọn thêm các đỉnh tạo cạnh đổi đúng 1 bit và đảo chiều F cho đủ cả 3 trục A, B, C.
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
