# Phòng thí nghiệm Tương tác MC/DC — Hệ thống Phanh khẩn cấp AEB

[![Live Demo](https://img.shields.io/badge/Live%20Demo-mcdc--aeb--lab.vercel.app-124A70?style=flat-square&logo=vercel&logoColor=white)](https://mcdc-aeb-lab.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Firebase](https://img.shields.io/badge/Firebase-Realtime%20DB-DD2C00?style=flat-square&logo=firebase&logoColor=white)](https://firebase.google.com)
[![Vitest](https://img.shields.io/badge/Vitest-15%2F15%20passed-136832?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev)

Ứng dụng web mô phỏng trực quan giúp khám phá bản chất toán học và ứng dụng công nghiệp của tiêu chuẩn kiểm thử **Unique-Cause MC/DC (*Modified Condition/Decision Coverage*)** trên các hệ thống an toàn tới hạn (*Safety-Critical Systems*).

> **Trải nghiệm trực tiếp:** [https://mcdc-aeb-lab.vercel.app](https://mcdc-aeb-lab.vercel.app)

Trong công nghiệp hàng không (**RTCA DO-178C — DAL A**) và ô tô hiện đại (**ISO 26262-6 — ASIL D**), một quyết định điều khiển có thể phụ thuộc vào hàng chục tín hiệu cảm biến. Kiểm thử vét cạn $2^N$ tổ hợp là bất khả thi về thời gian, còn kiểm thử nhánh đơn thuần (*Decision Coverage*) dễ bỏ lọt lỗi do hiện tượng **che lấp logic (*Masking*)**. Ứng dụng này trực quan hóa cách **MC/DC** thu gọn số ca kiểm thử xuống tối thiểu **$N + 1$ ca** mà vẫn chứng minh được từng điều kiện nguyên tử có tác động độc lập lên đầu ra.

---

## Các mô-đun mô phỏng tương tác

### I. Đường thử Phanh khẩn cấp tự động AEB (`2D Proving Ground`)
- Mô phỏng trực tiếp bài toán điều khiển phanh $F = (A \land B) \lor C$ theo ba tín hiệu vật lý: khoảng cách vật cản radar $d < 10\,\text{m}$ ($A$), vận tốc xe $v > 30\,\text{km/h}$ ($B$) và tín hiệu bàn đạp phanh của tài xế ($C$).
- Tích hợp 4 nút tình huống thực tế có đánh dấu trạng thái đang chọn: **`D6: Tự động phanh`**, **`D4: Kẹt xe bò chậm`**, **`D2: Đường thoáng nhanh`** và **`D1: Tài xế đạp gấp`**.
- Thanh trượt điều chỉnh khoảng cách, vận tốc và công tắc phanh đồng bộ tức thì với biểu thức logic $F$ và chuyển động GSAP 2D trên đường thử.

### II. Mạch cổng Logic & Hiện tượng Che lấp (`Masking Lab`)
- Sơ đồ cổng `AND` ($\land$) – `OR` ($\lor$) hiển thị dòng tín hiệu thời gian thực, gắn liền với **Câu lệnh điều kiện** của bộ điều khiển điện tử (ECU).
- Giả lập sự cố **cắt đứt dây cảm biến** (`A` hoặc `B`, kẹt mức `0`) để quan sát trực tiếp cách phần tử chi phối ($1 \lor x = 1$, $0 \land x = 0$) che giấu lỗi phần cứng dưới kiểm thử sơ sài.
- Hai nút **Bộ test nhanh** (tự động tô nổi trạng thái đang khớp): **`1. Điểm mù DC tại (1,1,1)`** và **`2. Bắt lỗi bằng cặp A (D6)`**.

### III. Bảng chân trị Lọc loại trừ & Không gian Boolean 3D $\{0,1\}^3$
- Lọc loại trừ từng bước các biến không xét để làm lộ diện các **cặp kiểm thử độc lập (*Independence Pairs*)** ngay trên bảng chân trị 8 dòng.
- Mô hình **khối siêu lập phương 3D $\{0,1\}^3$ xoay tự do bằng chuột**, ánh xạ mỗi ca kiểm thử thành một đỉnh và mỗi cặp độc lập thành một cạnh song song trục tọa độ.
- Minh họa hình học trực tiếp định lý cận dưới $|V| = |E| + k \ge N + 1$: đối chiếu cây khung liên thông tối ưu **4 đỉnh** ($k = 1$) với bẫy chọn nhầm tạo rừng **5 đỉnh, 2 thành phần rời nhau** ($k = 2$).

### IV. Trạm Săn Bug Hộp Đen (`Fault Mutation Testing`)
- Cấy 4 dạng đột biến lỗi vào hộp đen điều khiển AEB (kẹt cảm biến, sai lệch logic) và chạy đối chứng trực tiếp trên đường thử 2D.
- Chứng minh vì sao bộ test 2 ca và bộ test 4 ca đạt **100% DC & 100% CC** (khoảng cách Hamming đôi một bằng $2$) vẫn báo `PASS` và để lọt lỗi, trong khi bộ **4 ca chuẩn MC/DC** phát hiện ngay ca gây sai lệch.

### V. Đấu trường Lớp học Trực tiếp (`Smart Security Gate`)
- Bài toán mở rộng $F = A \lor (B \land C)$ (Thẻ từ, Camera AI nhận diện khuôn mặt, Mã PIN) kèm mô phỏng cửa kính trượt 2D bằng GSAP.
- Hỗ trợ 3 vòng thử thách: **`pair_b`** (Tìm cặp độc lập biến B), **`pair_c`** (Tìm cặp độc lập biến C) và **`min_4`** (Gộp bộ tối thiểu 4 ca).
- Đồng hồ đếm ngược 3 phút đồng bộ thời gian thực, tự động khóa nộp bài khi hết giờ, công bố đáp án đồng loạt và **Popup Bảng xếp hạng trực tiếp** sắp xếp theo độ chính xác và thời gian nộp bài nhanh nhất.

### VI. Giới hạn của Mô hình & Trạm Cấp phép Chứng nhận An toàn
- Khảo sát **điểm mù toán tử biên** (`v > 30` so với `v >= 30`), minh họa vì sao đạt **100% MC/DC** vẫn cần kết hợp *Boundary Value Analysis* tại mốc `30.0 km/h`.
- Phân tích biểu thức chứa biến lặp $F = (A \land B) \lor (\lnot A \land C)$ để giải thích giới hạn của *Unique-Cause MC/DC* và sự ra đời của *Masking MC/DC*.
- Bảng đối chiếu cấp độ an toàn **DAL (DO-178C)** – **ASIL (ISO 26262)** và **Trạm Cấp phép Chứng nhận An toàn** tương tác cho 3 lĩnh vực: Hàng không (`DO-178C DAL A`), Ô tô (`ISO 26262-6 ASIL D`) và Vũ trụ (`NASA NPR 7150.2`).

---

## Kiến trúc vận hành kép (Dual-Mode Architecture)

Ứng dụng tự động chuyển đổi giữa 2 chế độ dựa trên biến môi trường `VITE_FIREBASE_*`:

| Chế độ | Điều kiện kích hoạt | Hành vi |
| --- | --- | --- |
| **Realtime Class Mode** | Có cấu hình `VITE_FIREBASE_API_KEY` & `VITE_FIREBASE_DATABASE_URL` | Đồng bộ qua **Firebase Realtime Database & Auth**: người điều phối (Admin) mở khóa từng phần theo tiến độ thuyết trình, bật/tắt tự động dẫn lớp, chia sẻ mã QR nhanh, điều khiển đồng hồ Phần V và bảng xếp hạng trực tiếp. |
| **Local / Offline Mode** | Không có biến `VITE_FIREBASE_*` | Tự động chuyển sang `LocalSyncAdapter`: mở tự do toàn bộ 6 phần để người dùng tự trải nghiệm, bấm kiểm tra đáp án và lưu kết quả cục bộ mà không cần backend. |

---

## Công nghệ & Cấu trúc thư mục

- **Frontend:** React 19, TypeScript 5.7, Vite 6.
- **Đồ họa & Chuyển động:** Đồ họa vector SVG, phép chiếu phối cảnh 3D thời gian thực (không phụ thuộc WebGL nặng), GSAP 3 (`@gsap/react`, hỗ trợ `prefers-reduced-motion`), bộ biểu tượng `@phosphor-icons/react`.
- **Đồng bộ & Tiện ích:** Firebase modular SDK (`app`, `auth`, `database`), `qrcode.react`.
- **Thiết kế Responsive:** Tối ưu từ màn hình máy chiếu rộng đến thiết bị di động (`360×800`), toàn bộ bảng chân trị bọc vùng cuộn an toàn `.table-scroll`.
- **Kiểm thử:** Vitest (`15/15` unit tests cho động cơ toán học MC/DC và logic điều khiển/xếp hạng).

```text
src/
├── engine/                 # Động cơ toán học thuần TypeScript (MC/DC, Hamming, mutation)
│   ├── mcdcEngine.ts
│   ├── mcdcEngine.test.ts
│   ├── scenarios.ts
│   └── types.ts
├── state/                  # Quản lý trạng thái & adapter đồng bộ kép (Firebase / Local)
│   ├── controlLogic.ts
│   ├── controlLogic.test.ts
│   ├── firebaseSyncAdapter.ts
│   ├── labStore.tsx
│   └── syncAdapter.ts
├── components/             # Thành phần UI & trực quan hóa dùng chung
│   ├── AebTrackCanvas.tsx
│   ├── BooleanCube3D.tsx
│   ├── LogicCircuitSvg.tsx
│   ├── ArenaLeaderboardModal.tsx
│   ├── AdminControlBar.tsx
│   ├── AdminLoginModal.tsx
│   ├── LockedStageNotice.tsx
│   ├── QrShareModal.tsx
│   └── TopNav.tsx
├── stages/                 # 6 mô-đun mô phỏng tương ứng 6 phần trình bày
│   ├── Stage1AebIntro.tsx
│   ├── Stage2LogicCircuit.tsx
│   ├── Stage3TruthCube.tsx
│   ├── Stage4MutationHunt.tsx
│   ├── Stage5ClassArena.tsx
│   └── Stage6LimitsBoundary.tsx
├── styles/                 # Hệ thống design token, layout & CSS responsive
│   ├── tokens.css
│   ├── base.css
│   └── layout.css
├── App.tsx
└── main.tsx
```

---

## Cài đặt & Chạy trên máy cục bộ

### Yêu cầu
- **Node.js** `>= 18` và **npm**.

### Khởi chạy nhanh
```bash
git clone https://github.com/tquang39/mcdc-aeb-lab.git
cd mcdc-aeb-lab
npm install
npm run dev
```
Mở trình duyệt tại **`http://localhost:5173`**. *(Trên Windows có thể nhấp đúp file `mo_web.bat` để tự động khởi chạy).*

### Các lệnh kiểm thử & đóng gói
```bash
npm run test     # Chạy 15 unit test Vitest (động cơ MC/DC & logic điều khiển/xếp hạng)
npm run build    # Kiểm tra kiểu TypeScript và đóng gói production vào dist/
npm run preview  # Xem trước bản dựng production cục bộ
```

### Phím tắt trình chiếu
- Phím **`1` – `6`**: Chuyển nhanh giữa 6 mô-đun mô phỏng.
- Phím **`F`**: Bật/tắt chế độ mở rộng toàn khung cho máy chiếu.

### Triển khai chế độ Realtime (Vercel + Firebase)
Sao chép `.env.example` thành `.env.local` và điền thông tin project Firebase của bạn. Hướng dẫn cấu hình chi tiết từng bước cho Firebase Auth, Realtime Database Rules (`firebase.rules.json`) và Vercel được ghi tại [`DEPLOY_REALTIME.md`](./DEPLOY_REALTIME.md).

---

## Bối cảnh học thuật & Nhóm thực hiện

Dự án được thực hiện cho chuyên đề **Chủ đề 04 — Học phần Logic Ứng Dụng** tại **Khoa Toán - Cơ - Tin học, Trường Đại học Khoa học Tự nhiên, ĐHQGHN (HUS)**.

| Phần | Mô-đun | Thành viên phụ trách |
| --- | --- | --- |
| I | Đặt vấn đề & Mô phỏng AEB 2D | Lương Quang Tùng |
| II | Cơ sở logic & Hiện tượng che lấp | Vũ Nhân Tông |
| III | Bảng chân trị & Khối Boolean 3D | Trần Mạnh Toàn |
| IV | Săn bug hộp đen & Đột biến | Nguyễn Hải Lộc |
| V | Đấu trường lớp học (Cổng an ninh) | Trần Quang Vũ |
| VI | Giới hạn biên & Chứng nhận an toàn | Nguyễn Viết Gia Huy |

---

## Tài liệu tham khảo

1. P. Ammann & J. Offutt (2016), *Introduction to Software Testing* (2nd ed., Chapter 8: Logic Coverage), Cambridge University Press.
2. J. J. Chilenski & S. P. Miller (1994), *"Applicability of Modified Condition/Decision Coverage to Software Testing"*, Software Engineering Journal, 9(5), 193–200.
3. K. J. Hayhurst, D. S. Veerhusen, J. J. Chilenski & L. K. Rierson (2001), *A Practical Tutorial on Modified Condition/Decision Coverage*, NASA/TM-2001-210876.
4. RTCA DO-178C (*Software Considerations in Airborne Systems and Equipment Certification*) & ISO 26262-6 (*Road vehicles — Functional safety*).

---

*(Quy tắc đóng góp mã nguồn và phân vùng file dành cho thành viên phát triển được quy định tại [`AGENTS.md`](./AGENTS.md)).*
