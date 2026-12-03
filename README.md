# Phòng thí nghiệm tương tác MC/DC — Hệ thống Phanh khẩn cấp AEB

Ứng dụng web mô phỏng trực quan phục vụ báo cáo chuyên đề 60 phút **Chủ đề 04: Kiểm thử điều kiện logic theo tiêu chuẩn MC/DC (Unique-Cause MC/DC)** thuộc học phần **Logic Ứng Dụng** — Khoa Toán - Cơ - Tin học, Trường Đại học Khoa học Tự nhiên, ĐHQGHN (HUS).

> **QUAN TRỌNG DÀNH CHO THÀNH VIÊN NHÓM & AI AGENT:**  
> Trước khi chỉnh sửa bất kỳ dòng code nào, **bắt buộc đọc kỹ [`AGENTS.md`](./AGENTS.md)** để nắm rõ phân vùng file của từng thành viên, danh sách file khóa cứng và quy trình tạo nhánh Git tránh xung đột khi gộp code.

---

## 1. Cấu trúc 6 Phần tương tác (Đồng bộ 100% với Slide thuyết trình)

Bài toán xuyên suốt: **Hệ thống Phanh khẩn cấp tự động trên ô tô (AEB)** với biểu thức quyết định $F = (A \land B) \lor C$, cùng bài toán hoạt động lớp **Cổng an ninh chung cư thông minh** $F = A \lor (B \land C)$.

| Phần | Thành viên phụ trách | Màn hình tương tác | Nội dung mô phỏng chính |
|:---:|:---|:---|:---|
| **I** | **Lương Quang Tùng** | [`src/stages/Stage1AebIntro.tsx`](./src/stages/Stage1AebIntro.tsx) | Đường thử xe AEB 2D chạy GSAP theo khoảng cách $d$, vận tốc $v$, chân phanh $C$; thanh kéo quy đổi chi phí $2^N$ vs $N+1$ ($N=30$: ~340 năm vs ~5 phút); kiểm chứng bẫy biến phụ thuộc $(v>60, v>30)$. |
| **II** | **Vũ Nhân Tông** | [`src/stages/Stage2LogicCircuit.tsx`](./src/stages/Stage2LogicCircuit.tsx) | Bảng 3 công tắc nguyên tử `A, B, C`, soi dòng lệnh điều kiện ECU, mạch cổng `AND–OR` xung điện thời gian thực và thí nghiệm cắt đứt dây cảm biến minh họa hiện tượng che lấp (*Masking*). |
| **III** | **Trần Mạnh Toàn** | [`src/stages/Stage3TruthCube.tsx`](./src/stages/Stage3TruthCube.tsx) | Bảng chân trị 8 dòng lọc loại trừ từng bước kết hợp khối siêu lập phương 3D $\{0,1\}^3$ xoay chuột trực tiếp (đối chiếu cây tối ưu 4 đỉnh `{D2,D4,D5,D6}` / `{D2,D3,D4,D6}` với bẫy 5 ca `{D0,D1,D2,D4,D6}`). |
| **IV** | **Nguyễn Hải Lộc** | [`src/stages/Stage4MutationHunt.tsx`](./src/stages/Stage4MutationHunt.tsx) | Trạm săn bug hộp đen đối chứng $T_1=\{D_0,D_7\}$, $T_2=\{D_0,D_3,D_5,D_6\}$ (khoảng cách Hamming $=2$) và bộ MC/DC chuẩn trước 4 lỗi giả lập kẹt tín hiệu, nối trực tiếp xuống đường thử xe thực tế. |
| **V** | **Trần Quang Vũ** | [`src/stages/Stage5ClassArena.tsx`](./src/stages/Stage5ClassArena.tsx) | Đấu trường lớp học 8 phút cho bài toán Cổng an ninh $F = A \lor (B \land C)$: cửa kính 2D đóng/mở bằng GSAP, đồng hồ đếm ngược `03:00`, chấm tự động cặp độc lập & bộ 4 ca tối thiểu, bảng lưu kết quả lớp. |
| **VI** | **Nguyễn Viết Gia Huy** | [`src/stages/Stage6LimitsBoundary.tsx`](./src/stages/Stage6LimitsBoundary.tsx) | Thí nghiệm điểm mù toán tử biên (`v > 30` vs `v >= 30` lệch nhau đúng tại `v = 30.0 km/h` dù đạt 100% MC/DC) và minh họa biểu thức biến lặp $F=(A\land B)\lor(\lnot A\land C)$ cần *Masking MC/DC*. |

---

## 2. Hướng dẫn cài đặt & Chạy ứng dụng

### Yêu cầu môi trường
- **Node.js** `>= 18` (khuyến nghị Node 20/22/24 LTS) và **npm**.

### Dành cho máy thuyết trình trên giảng đường (Windows)
- Chỉ cần nhấp đúp file **`mo_web.bat`** trong thư mục dự án — script sẽ tự kiểm tra thư viện, bật server local và mở trình duyệt tới `http://localhost:5173` (hoạt động 100% offline không cần mạng phòng học).
- **Phím tắt trình chiếu nhanh:**
  - Nhấn phím số **`1` .. `6`**: Chuyển tức thì sang Phần I .. Phần VI.
  - Nhấn phím **`F`**: Bật/tắt chế độ khung màn chiếu rộng.

### Dành cho thành viên nhóm phát triển bằng Terminal
```powershell
git clone https://github.com/tquang39/mcdc-aeb-lab.git
cd mcdc-aeb-lab
npm ci
npm run dev
```

Các lệnh kiểm tra chất lượng bắt buộc trước khi đẩy code:
```powershell
npm run test     # Chạy bộ 7 unit test Vitest kiểm chứng toán học MC/DC
npm run build    # Kiểm tra TypeScript strict & đóng gói Vite production
```

---

## 3. Quy trình làm việc nhóm không xung đột Git

1. **Tạo nhánh riêng** theo đúng phần mình phụ trách (không push thẳng vào `main`):
   - `feat/phan-1-tung` · `feat/phan-2-tong` · `feat/phan-3-toan` · `feat/phan-4-loc` · `feat/phan-5-vu` · `feat/phan-6-huy`
2. **Chỉ sửa đúng file `StageX...tsx` của phần mình** (hoặc tạo thêm file phụ trong `src/stages/stageX/`). Không tự ý sửa `package.json`, `src/styles/*`, `src/engine/*`, `src/components/*` để tránh xung đột với 5 thành viên còn lại.
3. Nếu dùng AI hỗ trợ code, hãy mở [`AGENTS.md`](./AGENTS.md) (Mục 4 — Bước 3) và copy đoạn **Prompt khóa phạm vi** dán vào đầu cuộc trò chuyện.
4. Chạy `git status`, `npm run test` và `npm run build` sạch lỗi trước khi tạo Pull Request về nhánh `main`.

---

## 4. Kiến trúc thư mục & Công nghệ

- **Frontend & Motion:** React 19 + TypeScript + Vite 6 + GSAP 3 (`@gsap/react`) + `@phosphor-icons/react`.
- **Kiểm thử tự động:** Vitest (`src/engine/mcdcEngine.test.ts`).

```text
mcdc-aeb-lab/
├── AGENTS.md                 # Luật phân vùng file & chỉ thị bắt buộc cho AI Agent
├── README.md                 # Tài liệu tổng quan dự án
├── mo_web.bat                # Script mở nhanh 1-click trên Windows khi thuyết trình
├── src/
│   ├── styles/               # Hệ thống Design Tokens (:root), base & layout responsive
│   ├── engine/               # Động cơ toán học MC/DC thuần TS & bộ unit test Vitest
│   ├── state/                # Store trung tâm & SyncAdapter (sẵn sàng mở rộng Realtime)
│   ├── components/           # Component dùng chung (TopNav, AebTrackCanvas, LogicCircuit, Cube3D)
│   └── stages/               # 6 màn hình độc lập tương ứng 6 thành viên
└── vite.config.ts
```
