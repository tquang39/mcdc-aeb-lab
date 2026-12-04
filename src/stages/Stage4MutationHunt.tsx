import React, { useMemo, useState } from 'react';
import { Bug, ShieldWarning, CheckCircle, WarningOctagon } from '@phosphor-icons/react';
import { AebTrackCanvas } from '../components/AebTrackCanvas';
import { BooleanCube3D } from '../components/BooleanCube3D';
import { evaluateTestSuite, generateTruthTable, runMutationSuite } from '../engine/mcdcEngine';
import { AEB_SCENARIO } from '../engine/scenarios';
import type { RowId } from '../engine/types';

const SUITE_OPTIONS = ['t1_dc', 't2_hamming2', 'mcdc_opt1'] as const;

export const Stage4MutationHunt: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('t2_hamming2');
  const [selectedMutationId, setSelectedMutationId] = useState<string>('a_stuck_1');

  const preset = useMemo(
    () => AEB_SCENARIO.presets.find((p) => p.id === selectedPresetId) ?? AEB_SCENARIO.presets[1],
    [selectedPresetId]
  );

  const mutation = useMemo(
    () => AEB_SCENARIO.mutations.find((m) => m.id === selectedMutationId) ?? AEB_SCENARIO.mutations[0],
    [selectedMutationId]
  );

  const coverage = useMemo(
    () => evaluateTestSuite(AEB_SCENARIO, preset.rowIds),
    [preset]
  );

  const mutationReport = useMemo(
    () => runMutationSuite(AEB_SCENARIO, mutation, preset.rowIds),
    [mutation, preset]
  );

  const demoRow = useMemo(() => {
    const table = generateTruthTable(AEB_SCENARIO);
    return table.find((r) => r.id === mutation.recommendedDemoRow) ?? table[2];
  }, [mutation]);

  const demoDistance = demoRow.A === 1 ? 6 : 22;
  const demoSpeed = demoRow.B === 1 ? 50 : 12;
  const demoPedal = demoRow.C === 1;
  const demoFaultyOut = mutation.evalFaulty(demoRow);

  const selectablePresets = AEB_SCENARIO.presets.filter((p) =>
    (SUITE_OPTIONS as readonly string[]).includes(p.id)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Bug size={20} weight="bold" />
              <span>Bước 1: Chọn Bộ kiểm thử &amp; Lỗi giả lập (Slide IV.4)</span>
            </h2>
          </div>

          <div>
            <div style={{ fontWeight: 600, marginBottom: 'var(--space-2)', fontSize: '0.88rem' }}>
              Bộ kiểm thử đối chứng:
            </div>
            <div className="control-row">
              {selectablePresets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`btn btn-compact ${selectedPresetId === item.id ? 'btn-primary' : ''}`}
                  onClick={() => setSelectedPresetId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="metric-strip">
            <div className="metric-box">
              <span className="metric-label">Decision Coverage (DC)</span>
              <span className="metric-value" style={{ color: coverage.dcPassed ? 'var(--signal-safe)' : 'var(--signal-danger)' }}>
                {coverage.dcPassed ? '100% Đạt' : 'Trượt'}
              </span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Condition Coverage (CC)</span>
              <span className="metric-value" style={{ color: coverage.ccPassed ? 'var(--signal-safe)' : 'var(--signal-danger)' }}>
                {coverage.ccPassed ? '100% Đạt' : 'Trượt'}
              </span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Unique-Cause MC/DC</span>
              <span className="metric-value" style={{ color: coverage.mcdcPassed ? 'var(--signal-safe)' : 'var(--signal-danger)' }}>
                {coverage.mcdcPercent}% ({coverage.coveredVarsCount}/3)
              </span>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 600, marginBottom: 'var(--space-2)', fontSize: '0.88rem' }}>
              Cấy 1 lỗi ngầm vào phần mềm AEB:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {AEB_SCENARIO.mutations.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`btn ${selectedMutationId === m.id ? 'btn-danger' : ''}`}
                  style={{ justifyContent: 'space-between', textAlign: 'left' }}
                  onClick={() => setSelectedMutationId(m.id)}
                >
                  <span>{m.label}</span>
                  <span className="mono">{m.faultyFormula}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <ShieldWarning size={20} weight="bold" />
              <span>Kết quả chạy kiểm thử hộp đen trên bộ {preset.rowIds.join(', ')}</span>
            </h3>
            <span className={`status-pill ${mutationReport.detected ? 'is-safe' : 'is-danger'}`}>
              {mutationReport.detected
                ? `Bắt được lỗi tại ${mutationReport.killedByRows.join(', ')}`
                : 'Lọt lưới! Bộ test báo PASS 100%'}
            </span>
          </div>

          <div className="table-scroll">
            <table className="truth-table">
              <thead>
                <tr>
                  <th>Dòng</th>
                  <th>(A, B, C)</th>
                  <th>F chuẩn</th>
                  <th>F&apos; lỗi</th>
                  <th>Kết quả chạy test</th>
                </tr>
              </thead>
              <tbody>
                {mutationReport.results.map(({ row, expected, actual, mismatch }) => (
                  <tr key={row.id} className={mismatch ? 'is-danger' : ''}>
                    <td className="mono">
                      <strong>{row.id}</strong>
                    </td>
                    <td className="mono">
                      ({row.A}, {row.B}, {row.C})
                    </td>
                    <td>
                      <span className={`bit-cell ${expected === 1 ? 'is-one' : 'is-zero'}`}>{expected}</span>
                    </td>
                    <td>
                      <span className={`bit-cell ${mismatch ? 'is-danger' : actual === 1 ? 'is-one' : 'is-zero'}`}>
                        {actual}
                      </span>
                    </td>
                    <td>
                      {mismatch ? (
                        <span className="status-pill is-safe">
                          <CheckCircle size={14} weight="fill" /> Phát hiện lỗi!
                        </span>
                      ) : (
                        <span className="status-pill">PASS (không thấy khác biệt)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={`callout ${mutationReport.detected ? 'is-safe' : 'is-danger'}`}>
            {mutationReport.detected ? (
              <span>
                <strong>Chặn đứng lỗi trước khi xuất xưởng!</strong> Ca{' '}
                <strong className="mono">{mutationReport.killedByRows.join(', ')}</strong> chứng minh giá trị của MC/DC.
              </span>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <WarningOctagon size={18} weight="fill" />
                <span>
                  <strong>Nguy hiểm:</strong> Dù đạt 100% DC &amp; CC, bộ test này bỏ lọt hoàn toàn lỗi{' '}
                  <span className="mono">{mutation.faultyFormula}</span>. Hậu quả ngoài đời: {mutation.realWorldImpact}
                </span>
              </span>
            )}
          </div>

          <BooleanCube3D scenario={AEB_SCENARIO} selectedRowIds={preset.rowIds as RowId[]} compact />
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">
            Đưa phần mềm mang lỗi <span className="mono">{mutation.faultyFormula}</span> ra chạy ngoài đường thực tế (tại tình huống {demoRow.id})
          </h3>
        </div>
        <AebTrackCanvas
          distanceMeters={demoDistance}
          speedKmh={demoSpeed}
          pedalPressed={demoPedal}
          expectedOutput={demoRow.F}
          actualOutput={demoFaultyOut}
          faultLabel={`${mutation.label} (${mutation.faultyFormula})`}
          compact
        />
      </section>
    </div>
  );
};
