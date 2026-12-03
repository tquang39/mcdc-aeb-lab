# QUY TẮC PHỐI HỢP NHÓM & GIỚI HẠN AI AGENT (`AGENTS.md`)

> **CHỈ THỊ BẮT BUỘC DÀNH CHO MỌI AI CODING AGENT (Antigravity, Cursor, GitHub Copilot, Claude Code, Codex, Windsurf...):**
> Tài liệu này là **luật gốc cấp cao nhất** của kho mã nguồn `mcdc-aeb-lab`. Mọi AI Agent PHẢI đọc toàn bộ file này trước khi đề xuất hoặc chỉnh sửa bất kỳ dòng code nào. Mọi hành vi sửa ra ngoài vùng file được phép dưới đây đều bị nghiêm cấm để tránh xung đột Git (`merge conflict`) và tránh làm hỏng hệ thống dùng chung của cả 6 thành viên.

---

## 1. Phân vùng sở hữu File (1 Thành viên = 1 Vùng độc lập)

Trước khi bắt đầu sửa code, **AI Agent bắt buộc phải kiểm tra (hoặc hỏi lại người dùng)** xem người dùng đang phụ trách **Phần mấy (từ Phần I đến Phần VI)**. Mỗi thành viên **CHỈ ĐƯỢC SỬA** đúng file của phần mình (và nếu cần tách component/CSS phụ chỉ phục vụ riêng phần đó thì đặt gọn trong thư mục con riêng tương ứng):

| Phần | Thành viên phụ trách | File chính ĐƯỢC PHÉP sửa | Thư mục con riêng (tùy chọn nếu cần tách file) | Nhánh Git bắt buộc |
|:---:|:---|:---|:---|:---|
| **Phần I** | Lương Quang Tùng | `src/stages/Stage1AebIntro.tsx` | `src/stages/stage1/` | `feat/phan-1-tung` |
| **Phần II** | Vũ Nhân Tông | `src/stages/Stage2LogicCircuit.tsx` | `src/stages/stage2/` | `feat/phan-2-tong` |
| **Phần III** | Trần Mạnh Toàn | `src/stages/Stage3TruthCube.tsx` | `src/stages/stage3/` | `feat/phan-3-toan` |
| **Phần IV** | Nguyễn Hải Lộc | `src/stages/Stage4MutationHunt.tsx` | `src/stages/stage4/` | `feat/phan-4-loc` |
| **Phần V** | Trần Quang Vũ | `src/stages/Stage5ClassArena.tsx` | `src/stages/stage5/` | `feat/phan-5-vu` |
| **Phần VI** | Nguyễn Viết Gia Huy | `src/stages/Stage6LimitsBoundary.tsx` | `src/stages/stage6/` | `feat/phan-6-huy` |

---

## 2. Vùng Cấm Tuyệt Đối (Shared Core Lock — CẤM TỰ Ý SỬA)

Để 6 nhánh của 6 thành viên gộp (`merge`) vào `main` **không bao giờ đụng nhau**, AI Agent và thành viên **TUYỆT ĐỐI KHÔNG ĐƯỢC SỬA, ĐỔI TÊN, FORMAT LẠI HOẶC XÓA** các file dùng chung sau đây (trừ khi nhóm trưởng `tquang39` trực tiếp yêu cầu):

1. **Cấu hình & Thư viện gốc:**
   - `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `mo_web.bat`, `.gitignore`, `.env.example`, `firebase.rules.json`, `vercel.json`, `DEPLOY_REALTIME.md`, `AGENTS.md`, `README.md`.
   - **CẤM chạy `npm install <gói-mới>`** (như Tailwind, Bootstrap, AntD, MUI, Framer Motion, Three.js, Lucide...). Dự án đã có đủ `react`, `gsap`, `@gsap/react`, `@phosphor-icons/react`, `firebase`, `qrcode.react`. Cài thêm gói mới sẽ làm lệch `package-lock.json` và gây xung đột toàn nhóm.
2. **Khung ứng dụng & CSS chung:**
   - `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`
   - `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/layout.css`
   - *Lưu ý:* Nếu muốn viết thêm CSS chỉ dành riêng cho phần X của mình, hãy tạo file `src/stages/stageX/stageX.css`, import trực tiếp vào `StageX...tsx`, và **bắt buộc đặt tiền tố tên class theo số phần** (ví dụ `.s1-card`, `.s2-wire`, `.s5-arena-box`) để không đè lên CSS của 5 người còn lại!
3. **Động cơ toán học MC/DC & State dùng chung:**
   - `src/engine/types.ts`, `src/engine/mcdcEngine.ts`, `src/engine/scenarios.ts`, `src/engine/mcdcEngine.test.ts` *(đã khớp 100% đáp án bộ Slide LaTeX và pass 7/7 unit test)*.
   - `src/state/labStore.tsx`, `src/state/syncAdapter.ts`, `src/state/firebaseSyncAdapter.ts`, `src/state/controlLogic.ts`, `src/state/controlLogic.test.ts`.
4. **Component dùng chung nhiều phần:**
   - `src/components/TopNav.tsx`, `src/components/AdminControlBar.tsx`, `src/components/AdminLoginModal.tsx`, `src/components/QrShareModal.tsx`, `src/components/LockedStageNotice.tsx`, `src/components/ArenaLeaderboardModal.tsx`, `src/components/AebTrackCanvas.tsx`, `src/components/LogicCircuitSvg.tsx`, `src/components/BooleanCube3D.tsx`.
   - *Lưu ý:* Nếu bạn muốn chỉnh sửa sâu một hình vẽ/mô phỏng chỉ cho riêng phần của mình mà không ảnh hưởng phần người khác (ví dụ Tùng và Lộc đang dùng chung `AebTrackCanvas`, Toàn và Lộc đang dùng chung `BooleanCube3D`), hãy **tạo bản sao riêng đặt trong `src/stages/stageX/`** rồi sửa trên bản sao đó, tuyệt đối không sửa trực tiếp file trong `src/components/`!

---

## 3. Quy chuẩn Kỹ thuật, Giao diện & Toán học cho AI Agent

Khi viết hoặc nâng cấp giao diện bên trong `StageX...tsx`, AI Agent phải giữ đồng bộ với toàn dự án:

1. **Màu sắc & Giao diện (Design Tokens):**
   - Không gõ cứng mã màu `#hex` tùy tiện lệch tông; hãy tái sử dụng biến CSS có sẵn trong `src/styles/tokens.css`:
     - Nền & viền: `var(--bg-canvas)`, `var(--bg-surface)`, `var(--bg-muted)`, `var(--bg-elevated)`, `var(--border-subtle)`, `var(--border-strong)`
     - Chữ: `var(--ink-primary)`, `var(--ink-secondary)`, `var(--ink-muted)`, `var(--ink-on-brand)`
     - Tông chủ đạo HUS Navy: `var(--brand-primary)`, `var(--brand-soft)`, `var(--brand-border)`
     - Tín hiệu Đúng / Lỗi / Cảnh báo: `var(--signal-safe)`, `var(--signal-safe-bg)`, `var(--signal-danger)`, `var(--signal-danger-bg)`, `var(--signal-warn)`, `var(--signal-warn-bg)`
   - Tái sử dụng các class chuẩn có sẵn trong `base.css` & `layout.css`: `.panel`, `.panel-header`, `.panel-title`, `.grid-2`, `.grid-2-weighted`, `.grid-3`, `.btn`, `.btn-primary`, `.btn-safe`, `.btn-danger`, `.btn-compact`, `.status-pill`, `.callout`, `.truth-table`, `.bit-cell`, `.mono`.
2. **Icon & Chuyển động GSAP:**
   - **Chỉ dùng icon vector từ `@phosphor-icons/react`**; không dùng emoji (`🚗`, `✅`, `⚠️`...) làm icon giao diện.
   - Chuyển động GSAP phải bọc trong `useGSAP(() => { ... }, { scope: containerRef })` để tự dọn dẹp khi chuyển tab, tôn trọng `(prefers-reduced-motion: reduce)`, và chỉ animate `x`, `y`, `scale`, `rotation`, `autoAlpha`, `strokeDashoffset` (không dùng `transition: all`, không animate `width`/`height`/`top`/`left`).
   - Khi animate phần tử `<g>` trong SVG có sẵn tọa độ tĩnh `transform="translate(...)"`, phải bọc 1 thẻ `<g transform="translate(...)">` bên ngoài và gắn `ref` GSAP vào thẻ `<g>` bên trong để GSAP không ghi đè mất tọa độ gốc.
3. **Quy ước Toán học & TypeScript Strict:**
   - Giữ nguyên đánh số 8 dòng bảng chân trị từ `D0` đến `D7` theo nhị phân `index = 4*A + 2*B + C` (`D0 = 000`, `D1 = 001`, ..., `D7 = 111`) khớp với bộ Slide thuyết trình.
   - Dự án bật cờ TypeScript nghiêm ngặt (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`): **phải xóa mọi biến/import không dùng tới**, nếu không lệnh `npm run build` sẽ báo lỗi đỏ!

---

## 4. Quy trình 5 bước làm việc với Git cho 6 thành viên

### Bước 1: Clone dự án & cài đặt chuẩn xác
```powershell
git clone https://github.com/tquang39/mcdc-aeb-lab.git
cd mcdc-aeb-lab
npm ci
npm run dev
```
*(Dùng `npm ci` thay vì `npm install` để cài đúng 100% phiên bản trong `package-lock.json` mà không làm thay đổi file lock).*

### Bước 2: Tạo nhánh riêng của mình (KHÔNG code trực tiếp trên nhánh `main`)
Chọn đúng tên nhánh theo bảng ở Mục 1, ví dụ với Phần II (Tông):
```powershell
git checkout -b feat/phan-2-tong
```

### Bước 3: Dán câu lệnh khóa phạm vi khi dùng AI Agent
Mỗi khi mở AI (Antigravity, Cursor, Copilot...) để sửa phần của mình, hãy mở đầu bằng mẫu sau:

> Đọc kỹ file `AGENTS.md` ở gốc dự án trước khi làm. Tôi phụ trách **Phần [I/II/III/IV/V/VI]** nên bạn **CHỈ ĐƯỢC PHÉP chỉnh sửa `src/stages/Stage[X]...tsx`** (và tạo file phụ trong `src/stages/stage[x]/` nếu thật sự cần, với class CSS có tiền tố `.s[x]-`). Tuyệt đối không sửa `package.json`, `src/styles/*`, `src/engine/*`, `src/components/*` hay file của phần khác. Sau khi sửa xong, hãy chạy `npm run test` và `npm run build` đảm bảo 0 lỗi. Yêu cầu chỉnh sửa của tôi là: [...]

### Bước 4: Tự kiểm tra bắt buộc trước khi Commit
Chạy đủ 3 lệnh dưới đây — chỉ được commit khi cả 3 đều sạch:
```powershell
git status          # Kiểm tra: CHỈ hiện đúng file Stage của bạn (không dính file chung!)
npm run test        # Phải báo PASS 7/7 tests
npm run build       # Phải báo built thành công, 0 lỗi TypeScript
```
*(Nếu lỡ tay để AI sửa nhầm một file chung, khôi phục ngay file đó bằng lệnh: `git checkout -- <đường-dẫn-file-chung>`).*

### Bước 5: Đẩy nhánh riêng lên GitHub & Tạo Pull Request
```powershell
git add src/stages/
git commit -m "feat(stageX): cap nhat giao dien phan X"
git push -u origin feat/phan-X-ten
```
Sau đó lên GitHub bấm **Compare & pull request** vào nhánh `main` để nhóm trưởng kiểm tra và gộp code an toàn!
