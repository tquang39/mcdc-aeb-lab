import { describe, expect, it } from 'vitest';
import {
  evaluateTestSuite,
  findAllIndependencePairs,
  generateTruthTable,
  runMutationSuite
} from './mcdcEngine';
import { AEB_SCENARIO, GATE_SCENARIO } from './scenarios';

describe('MC/DC Engine — Đồng bộ 100% với Slide Chủ đề 04', () => {
  it('sinh đủ 8 dòng bảng chân trị cho AEB với F0={D0,D2,D4} và F1={D1,D3,D5,D6,D7}', () => {
    const table = generateTruthTable(AEB_SCENARIO);
    expect(table).toHaveLength(8);
    expect(table.filter((r) => r.F === 0).map((r) => r.id)).toEqual(['D0', 'D2', 'D4']);
    expect(table.filter((r) => r.F === 1).map((r) => r.id)).toEqual(['D1', 'D3', 'D5', 'D6', 'D7']);
  });

  it('tìm đúng các cặp độc lập trên AEB: A=(D2,D6), B=(D4,D6), C có 3 ứng viên', () => {
    const pairs = findAllIndependencePairs(AEB_SCENARIO);
    expect(pairs.A.map((p) => `${p.rowZero}-${p.rowOne}`)).toEqual(['D2-D6']);
    expect(pairs.B.map((p) => `${p.rowZero}-${p.rowOne}`)).toEqual(['D4-D6']);
    expect(pairs.C.map((p) => `${p.rowZero}-${p.rowOne}`)).toEqual(['D0-D1', 'D2-D3', 'D4-D5']);
  });

  it('xác nhận Phản ví dụ 1 T1={D0,D7} đạt 100% DC & CC nhưng 0% MC/DC', () => {
    const report = evaluateTestSuite(AEB_SCENARIO, ['D0', 'D7']);
    expect(report.dcPassed).toBe(true);
    expect(report.ccPassed).toBe(true);
    expect(report.cdcPassed).toBe(true);
    expect(report.mcdcPercent).toBe(0);
    expect(report.mcdcPassed).toBe(false);
    expect(report.minHammingDistance).toBe(3);
  });

  it('xác nhận Phản ví dụ 2 T2={D0,D3,D5,D6} đạt DC & CC, Hamming=2 và 0% MC/DC', () => {
    const report = evaluateTestSuite(AEB_SCENARIO, ['D0', 'D3', 'D5', 'D6']);
    expect(report.dcPassed).toBe(true);
    expect(report.ccPassed).toBe(true);
    expect(report.mcdcPercent).toBe(0);
    expect(report.mcdcPassed).toBe(false);
    expect(report.minHammingDistance).toBe(2);
  });

  it('xác nhận 2 lỗi kẹt 1 ở Slide IV.4 lọt qua T2 nhưng bị bộ MC/DC {D2,D4,D5,D6} phát hiện', () => {
    const aStuck1 = AEB_SCENARIO.mutations.find((m) => m.id === 'a_stuck_1')!;
    const bStuck1 = AEB_SCENARIO.mutations.find((m) => m.id === 'b_stuck_1')!;

    expect(runMutationSuite(AEB_SCENARIO, aStuck1, ['D0', 'D3', 'D5', 'D6']).detected).toBe(false);
    expect(runMutationSuite(AEB_SCENARIO, bStuck1, ['D0', 'D3', 'D5', 'D6']).detected).toBe(false);

    const mcdcKillA = runMutationSuite(AEB_SCENARIO, aStuck1, ['D2', 'D4', 'D5', 'D6']);
    const mcdcKillB = runMutationSuite(AEB_SCENARIO, bStuck1, ['D2', 'D4', 'D5', 'D6']);
    expect(mcdcKillA.detected).toBe(true);
    expect(mcdcKillA.killedByRows).toEqual(['D2']);
    expect(mcdcKillB.detected).toBe(true);
    expect(mcdcKillB.killedByRows).toEqual(['D4']);
  });

  it('xác nhận 2 bộ tối ưu AEB 4 ca (1 mảnh liên thông) vs Bẫy 5 ca (2 mảnh rời)', () => {
    const opt1 = evaluateTestSuite(AEB_SCENARIO, ['D2', 'D4', 'D5', 'D6']);
    const opt2 = evaluateTestSuite(AEB_SCENARIO, ['D2', 'D3', 'D4', 'D6']);
    const trap5 = evaluateTestSuite(AEB_SCENARIO, ['D0', 'D1', 'D2', 'D4', 'D6']);

    expect(opt1.mcdcPassed).toBe(true);
    expect(opt1.isMinimal).toBe(true);
    expect(opt1.componentCount).toBe(1);

    expect(opt2.mcdcPassed).toBe(true);
    expect(opt2.isMinimal).toBe(true);
    expect(opt2.componentCount).toBe(1);

    expect(trap5.mcdcPassed).toBe(true);
    expect(trap5.isRedundantMcdc).toBe(true);
    expect(trap5.componentCount).toBe(2);
  });

  it('xác nhận đáp án Phần V Cổng an ninh: B=(D1,D3), C=(D2,D3), bộ tối thiểu {D1,D2,D3,D5} và {D1,D2,D3,D6}', () => {
    const pairs = findAllIndependencePairs(GATE_SCENARIO);
    expect(pairs.B.map((p) => `${p.rowZero}-${p.rowOne}`)).toEqual(['D1-D3']);
    expect(pairs.C.map((p) => `${p.rowZero}-${p.rowOne}`)).toEqual(['D2-D3']);

    const gateOpt1 = evaluateTestSuite(GATE_SCENARIO, ['D1', 'D2', 'D3', 'D5']);
    const gateOpt2 = evaluateTestSuite(GATE_SCENARIO, ['D1', 'D2', 'D3', 'D6']);
    expect(gateOpt1.mcdcPassed && gateOpt1.isMinimal).toBe(true);
    expect(gateOpt2.mcdcPassed && gateOpt2.isMinimal).toBe(true);
  });
});
