import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  AirplaneTilt,
  CarSimple,
  Repeat,
  RocketLaunch,
  SealCheck,
  ShieldCheck,
  Table,
  XCircle
} from '@phosphor-icons/react';
import type { Bit } from '../engine/types';

gsap.registerPlugin(useGSAP);

type DomainId = 'aviation' | 'automotive' | 'space';
type SubmissionLevel = 'dc' | 'mcdc';

interface DomainCase {
  id: DomainId;
  name: string;
  standard: string;
  targetLevel: string;
  requirement: string;
  systems: string;
  exampleTitle: string;
  formula: string;
  conditions: [string, string, string];
  dcRejectReason: string;
  mcdcApproveNote: string;
}

const DAL_ROWS = [
  { dal: 'A', impact: 'Thảm họa (máy bay rơi)', coverage: 'MC/DC', asil: 'ASIL D' },
  { dal: 'B', impact: 'Nguy hiểm, có thể gây thương vong', coverage: 'DC', asil: 'ASIL C' },
  { dal: 'C', impact: 'Nghiêm trọng', coverage: 'Statement (mỗi lệnh chạy ít nhất 1 lần)', asil: 'ASIL B' },
  { dal: 'D', impact: 'Nhẹ', coverage: 'Không yêu cầu độ phủ cấu trúc', asil: 'ASIL A' },
  { dal: 'E', impact: 'Không ảnh hưởng', coverage: 'Không', asil: 'QM' }
];

const DOMAIN_CASES: DomainCase[] = [
  {
    id: 'aviation',
    name: 'Hàng không',
    standard: 'RTCA DO-178C',
    targetLevel: 'DAL A',
    requirement: 'DAL A (lỗi gây thảm họa): bắt buộc MC/DC (Bảng A-7). DAL B chỉ cần DC.',
    systems: 'Fly-by-wire, FADEC, lái tự động',
    exampleTitle: 'Kích hoạt đảo chiều lực đẩy khi hạ cánh (FADEC)',
    formula: 'F = (A ∧ B) ∨ C',
    conditions: [
      'A: Cảm biến bánh đáp chạm đường băng',
      'B: Phi công kéo cần đảo lực đẩy',
      'C: Công tắc hãm khẩn cấp trong buồng lái'
    ],
    dcRejectReason:
      'Hồ sơ chỉ đạt DC nên tối đa chỉ đủ chuẩn DAL B, không đáp ứng yêu cầu bắt buộc Bảng A-7 cho phần mềm bay DAL A.',
    mcdcApproveNote:
      'Mỗi cảm biến A, B, C đã chứng minh tác động độc lập, đạt điều kiện chứng nhận RTCA DO-178C mức DAL A.'
  },
  {
    id: 'automotive',
    name: 'Ô tô',
    standard: 'ISO 26262-6',
    targetLevel: 'ASIL D',
    requirement: 'ASIL D: MC/DC khuyến nghị cao (++); ASIL B đến C: khuyến nghị (+).',
    systems: 'Phanh AEB, túi khí, ADAS',
    exampleTitle: 'Phanh khẩn cấp tự động (AEB) và bung túi khí',
    formula: 'F = (A ∧ B) ∨ C',
    conditions: [
      'A: Radar phát hiện vật cản gần (d < 10 m)',
      'B: Xe di chuyển tốc độ cao (v > 30 km/h)',
      'C: Tài xế đạp mạnh chân phanh khẩn cấp'
    ],
    dcRejectReason:
      'Kiểm thử DC chưa chứng minh chống che lấp cảm biến, chưa đạt mức khuyến nghị cao (++) cho hệ thống an toàn ASIL D.',
    mcdcApproveNote:
      'Bộ kiểm thử cô lập đầy đủ từng cảm biến, đáp ứng mức khuyến nghị cao (++) theo chuẩn ISO 26262-6 ASIL D.'
  },
  {
    id: 'space',
    name: 'Vũ trụ',
    standard: 'NASA NPR 7150.2',
    targetLevel: '100% MC/DC',
    requirement: 'Phần mềm an toàn tới hạn trên tàu không gian: bắt buộc 100% MC/DC.',
    systems: 'Điều khiển tàu vũ trụ, hủy phóng khẩn cấp',
    exampleTitle: 'Hệ thống tự động hủy phóng khẩn cấp (Launch Abort)',
    formula: 'F = (A ∧ B) ∨ C',
    conditions: [
      'A: Độ lệch quỹ đạo vượt ngưỡng an toàn',
      'B: Áp suất buồng đốt rơi bất thường',
      'C: Tín hiệu lệnh hủy phóng từ trung tâm mặt đất'
    ],
    dcRejectReason:
      'Chỉ đạt DC vẫn còn điểm mù che lấp giữa các cảm biến tên lửa, không vượt qua quy trình thẩm định NASA NPR 7150.2.',
    mcdcApproveNote:
      'Đạt 100% MC/DC theo NASA NPR 7150.2, sẵn sàng phê duyệt bay cho phần mềm điều khiển tàu vũ trụ.'
  }
];

export const Stage6LimitsBoundary: React.FC = () => {
  const [repA, setRepA] = useState<Bit>(0);
  const [repB, setRepB] = useState<Bit>(1);
  const [repC, setRepC] = useState<Bit>(1);

  const [activeDomainId, setActiveDomainId] = useState<DomainId>('aviation');
  const [submissionLevel, setSubmissionLevel] = useState<SubmissionLevel>('mcdc');

  const certScopeRef = useRef<HTMLElement>(null);

  const repF: Bit = (repA === 1 && repB === 1) || (repA === 0 && repC === 1) ? 1 : 0;
  const activeDomain = DOMAIN_CASES.find((item) => item.id === activeDomainId) ?? DOMAIN_CASES[0];
  const isApproved = submissionLevel === 'mcdc';

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.cert-stamp',
          { scale: 0.94, autoAlpha: 0.65 },
          { scale: 1, autoAlpha: 1, duration: 0.24, ease: 'power2.out' }
        );
      });
    },
    { scope: certScopeRef, dependencies: [activeDomainId, submissionLevel] }
  );

  const renderDomainIcon = (id: DomainId) => {
    if (id === 'aviation') return <AirplaneTilt size={20} weight="bold" />;
    if (id === 'automotive') return <CarSimple size={20} weight="bold" />;
    return <RocketLaunch size={20} weight="bold" />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Repeat size={20} weight="bold" />
              <span>Thí nghiệm 1: Biến lặp &amp; Lập luận 3 lớp (Slide VI.2)</span>
            </h3>
          </div>

          <div className="callout is-brand">
            <strong>Biểu thức có biến lặp:</strong>{' '}
            <span className="mono">F = (A &and; B) &or; (&not;A &and; C)</span>. Vì <span className="mono">A</span> xuất hiện ở cả 2 nhánh, mỗi lần đổi <span className="mono">A</span> thì cả <span className="mono">A</span> lẫn <span className="mono">&not;A</span> cùng lật &rarr; cần biến thể <strong>Masking MC/DC</strong>.
          </div>

          <div className="control-row">
            <button
              type="button"
              className={`btn btn-compact ${repA === 1 ? 'btn-primary' : ''}`}
              onClick={() => setRepA((p) => (p === 1 ? 0 : 1))}
            >
              A = {repA} (&not;A = {repA === 1 ? 0 : 1})
            </button>
            <button
              type="button"
              className={`btn btn-compact ${repB === 1 ? 'btn-primary' : ''}`}
              onClick={() => setRepB((p) => (p === 1 ? 0 : 1))}
            >
              B = {repB}
            </button>
            <button
              type="button"
              className={`btn btn-compact ${repC === 1 ? 'btn-primary' : ''}`}
              onClick={() => setRepC((p) => (p === 1 ? 0 : 1))}
            >
              C = {repC}
            </button>
            <span className={`status-pill ${repF === 1 ? 'is-safe' : 'is-danger'} mono`}>F = {repF}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div className="callout is-safe">
              <strong>Lớp 1 (Đảm bảo gì):</strong> Chứng minh từng điều kiện nguyên tử có tác động độc lập, phát hiện lỗi nhầm toán tử logic (&and;/&or;/&not;) hoặc biến dư thừa.
            </div>
            <div className="callout is-warn">
              <strong>Lớp 2 (Không đảm bảo gì):</strong> Không phát hiện lỗi biên (&gt; thành &ge;), thiếu điều kiện trong đặc tả, hoặc phụ thuộc chéo ngoài biểu thức.
            </div>
            <div className="callout">
              <strong>Lớp 3 (Vì sao vẫn dùng):</strong> Giảm chi phí từ 2^N xuống tuyến tính N+1 (bắt buộc ở DO-178C DAL A và khuyến nghị cao ở ISO 26262 ASIL D) khi kết hợp cùng kiểm thử biên.
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Table size={20} weight="bold" />
              <span>So sánh cấp DAL (DO-178C) và ASIL (ISO 26262)</span>
            </h3>
            <span className={`status-pill ${isApproved ? 'is-safe' : 'is-warn'}`}>
              {isApproved ? 'Đang khớp: DAL A (MC/DC)' : 'Hồ sơ DC chỉ đạt tới DAL B'}
            </span>
          </div>

          <div className="table-scroll">
            <table className="truth-table">
              <thead>
                <tr>
                  <th>DAL</th>
                  <th>Hậu quả khi lỗi</th>
                  <th>Độ phủ (DO-178C)</th>
                  <th>Tương đương ở ô tô</th>
                </tr>
              </thead>
              <tbody>
                {DAL_ROWS.map((r) => {
                  const rowClass =
                    isApproved && r.dal === 'A'
                      ? 'is-safe'
                      : !isApproved && r.dal === 'B'
                        ? 'is-warn'
                        : undefined;
                  return (
                    <tr key={r.dal} className={rowClass}>
                      <td className="mono">
                        <strong>{r.dal}</strong>
                      </td>
                      <td>{r.impact}</td>
                      <td>{r.coverage}</td>
                      <td className="mono">{r.asil}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel" ref={certScopeRef}>
        <div className="panel-header">
          <h3 className="panel-title">
            <ShieldCheck size={20} weight="bold" />
            <span>Trạm Cấp phép Chứng nhận An toàn (Slide VI.1: Hàng không, Ô tô, Vũ trụ)</span>
          </h3>
          <div className="control-row">
            <button
              type="button"
              className={`btn btn-compact ${submissionLevel === 'dc' ? 'btn-danger' : ''}`}
              aria-pressed={submissionLevel === 'dc'}
              onClick={() => setSubmissionLevel('dc')}
            >
              Nộp hồ sơ: Chỉ đạt DC
            </button>
            <button
              type="button"
              className={`btn btn-compact ${submissionLevel === 'mcdc' ? 'btn-safe' : ''}`}
              aria-pressed={submissionLevel === 'mcdc'}
              onClick={() => setSubmissionLevel('mcdc')}
            >
              Nộp hồ sơ: Đạt 100% MC/DC
            </button>
          </div>
        </div>

        <div className="grid-3">
          {DOMAIN_CASES.map((item) => {
            const isActive = item.id === activeDomainId;
            return (
              <button
                key={item.id}
                type="button"
                className={`btn ${isActive ? 'btn-primary' : ''}`}
                aria-pressed={isActive}
                onClick={() => setActiveDomainId(item.id)}
                style={{
                  minHeight: '56px',
                  justifyContent: 'space-between',
                  padding: 'var(--space-2) var(--space-3)'
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  {renderDomainIcon(item.id)}
                  <span>{item.name}</span>
                </span>
                <span className="mono" style={{ fontSize: '0.82rem', opacity: 0.9 }}>
                  {item.standard}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid-2-weighted">
          <div className="callout" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div className="control-row" style={{ justifyContent: 'space-between' }}>
              <strong>{activeDomain.exampleTitle}</strong>
              <span className="status-pill is-brand mono">{activeDomain.formula}</span>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              <strong>Chuẩn áp dụng:</strong> {activeDomain.standard} ({activeDomain.targetLevel}). {activeDomain.requirement}
            </p>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              <strong>Hệ thống điển hình:</strong> {activeDomain.systems}.
            </p>
            <ul
              style={{
                paddingLeft: 'var(--space-5)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '0.86rem'
              }}
            >
              {activeDomain.conditions.map((cond) => (
                <li key={cond}>{cond}</li>
              ))}
            </ul>
          </div>

          <div
            className={`callout cert-stamp ${isApproved ? 'is-safe' : 'is-danger'}`}
            style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--space-3)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              {isApproved ? <SealCheck size={28} weight="fill" /> : <XCircle size={28} weight="fill" />}
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {isApproved
                    ? `Đạt chuẩn cấp phép (${activeDomain.standard} ${activeDomain.targetLevel})`
                    : `Từ chối cấp phép (${activeDomain.standard} ${activeDomain.targetLevel})`}
                </div>
                <div style={{ fontSize: '0.82rem' }}>
                  Hồ sơ kiểm thử nộp: {isApproved ? '100% Unique-Cause MC/DC' : 'Chỉ đạt Decision Coverage (DC)'}
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.88rem' }}>
              {isApproved ? activeDomain.mcdcApproveNote : activeDomain.dcRejectReason}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
