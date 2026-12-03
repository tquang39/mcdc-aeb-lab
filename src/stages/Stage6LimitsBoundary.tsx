import React, { useState } from 'react';
import { BookOpen, Repeat, Table } from '@phosphor-icons/react';
import type { Bit } from '../engine/types';

const DAL_ROWS = [
  { dal: 'A', impact: 'Thảm họa (máy bay rơi)', coverage: 'MC/DC', asil: 'ASIL D' },
  { dal: 'B', impact: 'Nguy hiểm, có thể gây thương vong', coverage: 'DC', asil: 'ASIL C' },
  { dal: 'C', impact: 'Nghiêm trọng', coverage: 'Statement (mỗi lệnh chạy ít nhất 1 lần)', asil: 'ASIL B' },
  { dal: 'D', impact: 'Nhẹ', coverage: 'Không yêu cầu độ phủ cấu trúc', asil: 'ASIL A' },
  { dal: 'E', impact: 'Không ảnh hưởng', coverage: 'Không', asil: 'QM' }
];

const REFERENCES = [
  {
    tag: 'Giáo trình',
    text: 'P. Ammann, J. Offutt. Introduction to Software Testing, 2nd ed., Ch. 8. Cambridge University Press, 2016.',
    links: [{ label: 'doi:10.1017/9781316771273', href: 'https://doi.org/10.1017/9781316771273' }]
  },
  {
    tag: 'Bài báo gốc',
    text: 'J. J. Chilenski, S. P. Miller. Applicability of modified condition/decision coverage to software testing. Software Engineering Journal, 9(5):193–200, 1994.',
    links: [{ label: 'doi:10.1049/sej.1994.0025', href: 'https://doi.org/10.1049/sej.1994.0025' }]
  },
  {
    tag: 'NASA',
    text: 'K. J. Hayhurst, D. S. Veerhusen, J. J. Chilenski, L. K. Rierson. A Practical Tutorial on Modified Condition/Decision Coverage. NASA/TM-2001-210876, 2001.',
    links: [{ label: 'ntrs.nasa.gov/citations/20010057789', href: 'https://ntrs.nasa.gov/citations/20010057789' }]
  },
  {
    tag: 'Chuẩn',
    text: 'RTCA DO-178C. Software Considerations in Airborne Systems and Equipment Certification, 2011. ISO 26262-6:2018. Road vehicles – Functional safety – Part 6: Product development at the software level.',
    links: [
      { label: 'RTCA DO-178C', href: 'https://www.rtca.org/do-178/' },
      { label: 'ISO 26262-6:2018', href: 'https://www.iso.org/standard/68388.html' }
    ]
  }
];

export const Stage6LimitsBoundary: React.FC = () => {
  const [repA, setRepA] = useState<Bit>(0);
  const [repB, setRepB] = useState<Bit>(1);
  const [repC, setRepC] = useState<Bit>(1);

  const repF: Bit = (repA === 1 && repB === 1) || (repA === 0 && repC === 1) ? 1 : 0;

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
          </div>

          <table className="truth-table">
            <thead>
              <tr>
                <th>DAL</th>
                <th>Hậu quả khi lỗi</th>
                <th>Độ phủ yêu cầu</th>
                <th>Tương đương ở ô tô</th>
              </tr>
            </thead>
            <tbody>
              {DAL_ROWS.map((r) => (
                <tr key={r.dal} className={r.dal === 'A' ? 'is-selected' : undefined}>
                  <td className="mono">{r.dal}</td>
                  <td>{r.impact}</td>
                  <td>{r.coverage}</td>
                  <td className="mono">{r.asil}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">
            <BookOpen size={20} weight="bold" />
            <span>Tài liệu tham khảo</span>
          </h3>
        </div>

        <ol style={{ margin: 0, paddingLeft: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: '0.88rem' }}>
          {REFERENCES.map((r) => (
            <li key={r.tag}>
              <strong>[{r.tag}]</strong> {r.text}{' '}
              {r.links.map((l, i) => (
                <React.Fragment key={l.href}>
                  {i > 0 && ' · '}
                  <a href={l.href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brand-primary)' }}>
                    {l.label}
                  </a>
                </React.Fragment>
              ))}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
