# Phòng thí nghiệm tương tác MC/DC — Hệ thống Phanh khẩn cấp AEB

Ứng dụng web mô phỏng trực quan giúp khám phá bản chất toán học và ứng dụng thực tiễn của tiêu chuẩn kiểm thử **Unique-Cause MC/DC (*Modified Condition/Decision Coverage*)** trên các hệ thống an toàn tới hạn (*Safety-Critical Systems*).

Trong công nghiệp hàng không (**RTCA DO-178C — DAL A**) và ô tô hiện đại (**ISO 26262 — ASIL D**), một quyết định điều khiển thường phụ thuộc vào hàng chục tín hiệu cảm biến đầu vào. Kiểm thử vét cạn $2^N$ tổ hợp là bất khả thi về thời gian, trong khi kiểm thử nhánh đơn thuần (*Decision Coverage*) dễ bỏ lọt lỗi do hiện tượng **che lấp logic (*Masking*)**. Ứng dụng này trực quan hóa cách **MC/DC** thu gọn không gian kiểm thử từ $2^N$ xuống tối thiểu **$N + 1$ ca** mà vẫn chứng minh từng điều kiện nguyên tử có tác động độc lập tới quyết định đầu ra.

---

## Tính năng & Các mô-đun mô phỏng

### 1. Đường thử Phanh khẩn cấp tự động AEB (2D Proving Ground)
- Mô phỏng trực tiếp bài toán điều khiển phanh $F = (A \land B) \lor C$ theo ba thông số vật lý: khoảng cách radar $d < 10\,\text{m}$ ($A$), vận tốc xe $v > 30\,\text{km/h}$ ($B$) và tín hiệu bàn đạp phanh khẩn cấp của tài xế ($C$).
- Bộ quy đổi chi phí kiểm thử tương tác từ $N = 3$ đến $N = 30$ điều kiện (đối chiếu thời gian chạy giả lập phần cứng HIL: **~340 năm** với $2^{30}$ ca vét cạn so với **~5 phút** cho $31$ ca MC/DC).
- Công cụ kiểm chứng giả thiết độc lập thực tế và phát hiện tổ hợp bất khả thi (*infeasible vectors*) khi đặt biến phụ thuộc.

### 2. Phòng thí nghiệm Mạch cổng Logic & Hiện tượng Che lấp (Masking Lab)
- Sơ đồ cổng `AND` ($\land$) – `OR` ($\lor$) hiển thị dòng tín hiệu thời gian thực đồng bộ với câu lệnh điều kiện trong bộ điều khiển điện tử (ECU).
- Cho phép giả lập sự cố **đứt dây cảm biến** (kẹt mức `0`) để quan sát trực tiếp cách phần tử chi phối ($1 \lor x = 1$ và $0 \land x = 0$) che giấu hoàn toàn lỗi phần cứng nếu chỉ kiểm thử sơ sài theo *Decision Coverage*.

### 3. Bảng chân trị Lọc loại trừ & Không gian Boolean 3D $\{0,1\}^3$
- Từng bước cô lập các biến không xét để làm lộ diện các **cặp kiểm thử độc lập (*Independence Pairs*)** ngay trên bảng chân trị 8 dòng.
- Mô hình **khối siêu lập phương 3D $\{0,1\}^3$ xoay tự do bằng chuột**, biểu diễn mỗi ca kiểm thử là một đỉnh và mỗi cặp độc lập là một cạnh song song trục tọa độ.
- Minh họa hình học trực tiếp định lý cận dưới $|V| = |E| + k \ge N + 1$: đối chiếu cây khung liên thông tối ưu **4 đỉnh** ($k = 1$) với bẫy chọn nhầm tạo rừng **5 đỉnh, 2 thành phần rời nhau** ($k = 2$).

### 4. Trạm Săn Bug Hộp Đen (Fault Mutation Testing)
- Thử nghiệm cấy các lỗi phần cứng/lập trình điển hình (kẹt cảm biến ở mức `1` hoặc `0`, viết thiếu điều kiện tốc độ) vào hộp đen điều khiển AEB.
- Đối chứng trực tiếp vì sao cả bộ kiểm thử 2 ca lẫn bộ kiểm thử 4 ca đạt **100% DC & 100% CC** (khoảng cách Hamming đôi một bằng $2$) đều báo `PASS` và để lọt lỗi ra đường thử thực tế, trong khi bộ 4 ca chuẩn MC/DC phát hiện ngay ca gây lỗi.

### 5. Đấu trường Thực hành — Hệ thống Cổng an ninh thông minh
- Không gian luyện tập tương tác có bấm giờ cho bài toán mở rộng $F = A \lor (B \land C)$ (Thẻ từ hợp lệ, Camera AI nhận diện khuôn mặt, Mã PIN) kèm mô phỏng cửa kính trượt 2D.
- Hệ thống chấm và giải thích tự động từng lỗi suy luận thường gặp (dính bẫy che lấp khi $A = 1$, thiếu biến hoặc dư ca kiểm thử).

### 6. Giới hạn của Mô hình: Điểm mù Toán tử Biên & Biến lặp
- Thanh trượt vận tốc độ phân giải cao đối chiếu đặc tả `v > 30` với mã lỗi `v >= 30`, chứng minh trực quan vì sao đạt **100% MC/DC vẫn không thay thế được Phân tích giá trị biên (*Boundary Value Analysis*)** tại điểm mốc `30.0 km/h`.
- Khảo sát biểu thức chứa biến lặp $F = (A \land B) \lor (\lnot A \land C)$ để thấy giới hạn của *Unique-Cause MC/DC* và lý do ra đời biến thể *Masking MC/DC*.

---

## Công nghệ & Kiến trúc

- **Giao diện & Mô phỏng hình học:** React 19, TypeScript, Vite 6, đồ họa vector SVG và phép chiếu phối cảnh 3D thời gian thực (không phụ thuộc thư viện WebGL nặng, khởi chạy tức thì trên mọi cấu hình máy chiếu).
- **Chuyển động & Biểu tượng:** GSAP 3 (`@gsap/react`) tối ưu trên compositor layer, hỗ trợ đầy đủ `prefers-reduced-motion`; hệ thống biểu tượng vector từ `@phosphor-icons/react`.
- **Động cơ Toán học độc lập (`src/engine/`):** Các thuật toán sinh bảng chân trị, tìm cặp độc lập Unique-Cause, tính khoảng cách Hamming, đếm thành phần liên thông đồ thị và chạy kiểm thử đột biến được viết thuần TypeScript và kiểm chứng tự động bằng **Vitest**.

---

## Khởi chạy trên máy cục bộ

### Yêu cầu
- **Node.js** `>= 18` và **npm**.

### Cài đặt & Chạy chế độ phát triển
```bash
git clone https://github.com/tquang39/mcdc-aeb-lab.git
cd mcdc-aeb-lab
npm install
npm run dev
```
Mở trình duyệt tại **`http://localhost:5173`**. *(Trên Windows có thể nhấp đúp trực tiếp vào file `mo_web.bat` để tự động khởi chạy và mở trình duyệt).*

### Chạy kiểm thử & Đóng gói bản dựng
```bash
npm run test     # Chạy bộ unit test Vitest kiểm chứng động cơ toán học MC/DC
npm run build    # Kiểm tra kiểu TypeScript và xuất bản dựng tĩnh vào thư mục dist/
npm run preview  # Xem trước bản dựng production
```

### Phím tắt hỗ trợ trình chiếu
- Phím **`1` – `6`**: Chuyển nhanh giữa 6 mô-đun mô phỏng.
- Phím **`F`**: Bật/tắt chế độ mở rộng toàn khung cho màn chiếu lớn.

---

## Nền tảng học thuật & Nguồn tham khảo

Dự án được xây dựng phục vụ chuyên đề **Chủ đề 04 — Học phần Logic Ứng Dụng** tại **Khoa Toán - Cơ - Tin học, Trường Đại học Khoa học Tự nhiên, ĐHQGHN (HUS)**, dựa trên các tài liệu nền tảng:

1. P. Ammann & J. Offutt (2016), *Introduction to Software Testing* (2nd ed., Chapter 8: Logic Coverage), Cambridge University Press.
2. J. J. Chilenski & S. P. Miller (1994), *"Applicability of Modified Condition/Decision Coverage to Software Testing"*, Software Engineering Journal, 9(5), 193–200.
3. K. J. Hayhurst, D. S. Veerhusen, J. J. Chilenski & L. K. Rierson (2001), *A Practical Tutorial on Modified Condition/Decision Coverage*, NASA/TM-2001-210876.
4. RTCA DO-178C (*Software Considerations in Airborne Systems and Equipment Certification*) & ISO 26262-6 (*Road vehicles — Functional safety*).

*(Quy tắc đóng góp mã nguồn và phân vùng file dành cho thành viên phát triển được quy định riêng tại [`AGENTS.md`](./AGENTS.md)).*
