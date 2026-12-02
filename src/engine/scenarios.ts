import type { Bit, BooleanScenario } from './types';

export const AEB_SCENARIO: BooleanScenario = {
  id: 'aeb',
  title: 'Hệ thống Phanh khẩn cấp tự động (AEB)',
  formula: 'F = (A ∧ B) ∨ C',
  subExprLabel: 'A ∧ B',
  outputLabelTrue: 'Kích hoạt phanh',
  outputLabelFalse: 'Không phanh',
  conditions: {
    A: {
      key: 'A',
      label: 'Cảm biến Radar thấy vật cản gần',
      shortLabel: 'Vật cản gần',
      thresholdDesc: 'd < 10 m'
    },
    B: {
      key: 'B',
      label: 'Xe chạy với tốc độ cao',
      shortLabel: 'Tốc độ cao',
      thresholdDesc: 'v > 30 km/h'
    },
    C: {
      key: 'C',
      label: 'Tài xế đạp mạnh chân phanh',
      shortLabel: 'Đạp phanh gấp',
      thresholdDesc: 'pedal == pressed'
    }
  },
  evalSubExpr: ({ A, B }) => (A === 1 && B === 1 ? 1 : 0),
  evalF: ({ A, B, C }) => ((A === 1 && B === 1) || C === 1 ? 1 : 0),
  rowMeanings: {
    D0: 'Không phanh (đường thoáng, chạy chậm)',
    D1: 'Kích hoạt phanh (tài xế đạp phanh)',
    D2: 'Không phanh (chỉ chạy nhanh, đường thoáng)',
    D3: 'Kích hoạt phanh (chạy nhanh + đạp phanh)',
    D4: 'Không phanh (chỉ có vật cản, kẹt xe bò chậm)',
    D5: 'Kích hoạt phanh (vật cản + đạp phanh)',
    D6: 'Kích hoạt phanh (tự động: vật cản + tốc độ cao)',
    D7: 'Kích hoạt phanh (cả hai nhánh đều đúng)'
  },
  presets: [
    {
      id: 't1_dc',
      label: 'Phản ví dụ 1: T1 = {D0, D7}',
      rowIds: ['D0', 'D7'],
      note: '2 ca: Đạt 100% DC & CC nhưng 0% MC/DC (khoảng cách Hamming = 3).'
    },
    {
      id: 't2_hamming2',
      label: 'Phản ví dụ 2: T2 = {D0, D3, D5, D6}',
      rowIds: ['D0', 'D3', 'D5', 'D6'],
      note: '4 ca: Đạt 100% DC & CC nhưng 0% MC/DC vì mọi cặp đều cách nhau 2 bit.'
    },
    {
      id: 'mcdc_opt1',
      label: 'MC/DC tối ưu (Cách 1): {D2, D4, D5, D6}',
      rowIds: ['D2', 'D4', 'D5', 'D6'],
      note: 'Bộ test chính thức của nhóm: 4 ca tối thiểu (N+1), 1 cây liên thông.'
    },
    {
      id: 'mcdc_opt2',
      label: 'MC/DC tối ưu (Cách 2): {D2, D3, D4, D6}',
      rowIds: ['D2', 'D3', 'D4', 'D6'],
      note: 'Phương án tương đương 4 ca: chọn cặp (D2, D3) cho biến C.'
    },
    {
      id: 'mcdc_trap5',
      label: 'Bẫy 5 ca dư thừa: {D0, D1, D2, D4, D6}',
      rowIds: ['D0', 'D1', 'D2', 'D4', 'D6'],
      note: 'Đạt 100% MC/DC nhưng chọn (D0, D1) tách rời làm đồ thị thành 2 mảnh (5 đỉnh).'
    }
  ],
  mutations: [
    {
      id: 'a_stuck_1',
      label: 'Radar (A) kẹt ở 1 (luôn báo có vật cản)',
      faultyFormula: "F' = B ∨ C",
      causeDesc: 'Nhiễu cảm biến radar khiến A luôn trả về 1 kể cả khi đường trống.',
      evalFaulty: ({ B, C }) => (B === 1 || C === 1 ? 1 : 0),
      realWorldImpact: 'Khi xe chạy > 30 km/h trên đường hoàn toàn trống (D2: 0,1,0), xe tự phanh gấp giữa đường!',
      recommendedDemoRow: 'D2'
    },
    {
      id: 'b_stuck_1',
      label: 'Cảm biến tốc độ (B) kẹt ở 1 (quên kiểm tra tốc độ)',
      faultyFormula: "F' = A ∨ C",
      causeDesc: 'Lập trình viên gõ nhầm bỏ mất điều kiện B (hoặc cảm biến tốc độ kẹt mức 1).',
      evalFaulty: ({ A, C }) => (A === 1 || C === 1 ? 1 : 0),
      realWorldImpact: 'Khi kẹt xe bò chậm 10 km/h sát xe trước (D4: 1,0,0), xe tự phanh khựng liên tục!',
      recommendedDemoRow: 'D4'
    },
    {
      id: 'a_stuck_0',
      label: 'Radar (A) đứt dây kẹt ở 0',
      faultyFormula: "F' = C",
      causeDesc: 'Dây radar bị đứt khiến A luôn trả về 0; phanh tự động mất tác dụng hoàn toàn.',
      evalFaulty: ({ C }) => C,
      realWorldImpact: 'Xe phóng 50 km/h gặp vật cản gần (D6: 1,1,0) nhưng không tự phanh và đâm thẳng!',
      recommendedDemoRow: 'D6'
    },
    {
      id: 'c_stuck_1',
      label: 'Tín hiệu chân phanh (C) kẹt ở 1',
      faultyFormula: "F' = 1",
      causeDesc: 'Công tắc bàn đạp phanh chập mạch luôn gửi mức 1, che lấp toàn bộ mạch.',
      evalFaulty: (): Bit => 1,
      realWorldImpact: 'Ngay cả khi đỗ/chạy chậm đường trống (D0: 0,0,0), xe vẫn tự động khóa phanh!',
      recommendedDemoRow: 'D0'
    }
  ]
};

export const GATE_SCENARIO: BooleanScenario = {
  id: 'gate',
  title: 'Hệ thống Mở cổng an ninh chung cư thông minh',
  formula: 'F = A ∨ (B ∧ C)',
  subExprLabel: 'B ∧ C',
  outputLabelTrue: 'Cổng mở',
  outputLabelFalse: 'Cổng đóng',
  conditions: {
    A: {
      key: 'A',
      label: 'Quẹt thẻ từ hợp lệ',
      shortLabel: 'Thẻ từ',
      thresholdDesc: 'card == valid'
    },
    B: {
      key: 'B',
      label: 'Camera AI khớp khuôn mặt',
      shortLabel: 'Khuôn mặt AI',
      thresholdDesc: 'face == match'
    },
    C: {
      key: 'C',
      label: 'Nhập đúng mã PIN',
      shortLabel: 'Mã PIN',
      thresholdDesc: 'pin == valid'
    }
  },
  evalSubExpr: ({ B, C }) => (B === 1 && C === 1 ? 1 : 0),
  evalF: ({ A, B, C }) => (A === 1 || (B === 1 && C === 1) ? 1 : 0),
  rowMeanings: {
    D0: 'Cổng đóng (chưa có thẻ, sai mặt, sai PIN)',
    D1: 'Cổng đóng (chỉ đúng PIN, chưa khớp mặt)',
    D2: 'Cổng đóng (chỉ khớp mặt, chưa đúng PIN)',
    D3: 'Cổng mở (khớp khuôn mặt VÀ đúng PIN)',
    D4: 'Cổng mở (quẹt thẻ từ hợp lệ)',
    D5: 'Cổng mở (thẻ từ hợp lệ, che lấp B và C)',
    D6: 'Cổng mở (thẻ từ hợp lệ, che lấp B và C)',
    D7: 'Cổng mở (cả 3 điều kiện đều đúng)'
  },
  presets: [
    {
      id: 'gate_opt1',
      label: 'MC/DC tối ưu 4 ca (Cách 1): {D1, D2, D3, D5}',
      rowIds: ['D1', 'D2', 'D3', 'D5'],
      note: 'Cặp B=(D1,D3), C=(D2,D3), A=(D1,D5).'
    },
    {
      id: 'gate_opt2',
      label: 'MC/DC tối ưu 4 ca (Cách 2): {D1, D2, D3, D6}',
      rowIds: ['D1', 'D2', 'D3', 'D6'],
      note: 'Cặp B=(D1,D3), C=(D2,D3), A=(D2,D6).'
    },
    {
      id: 'gate_trap5',
      label: 'Bẫy 5 ca dư thừa: {D0, D1, D2, D3, D4}',
      rowIds: ['D0', 'D1', 'D2', 'D3', 'D4'],
      note: 'Chọn A=(D0,D4) không giao với {D1,D2,D3} nên dư 1 ca.'
    }
  ],
  mutations: []
};
