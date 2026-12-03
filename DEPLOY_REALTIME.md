# Hướng dẫn Deploy Chế độ Realtime Admin-Unlock (5 phút)

Ứng dụng **MC/DC AEB Lab** hỗ trợ song song 2 chế độ:
- **Chế độ Local offline** (khi chạy `mo_web.bat` hoặc chưa có biến môi trường Firebase): Tự động mở cả 6 phần.
- **Chế độ Lớp học Realtime** (sau khi deploy lên Vercel + nối Firebase): Mặc định chỉ mở **Phần I**; người điều phối đăng nhập **Admin** để mở khóa dần từng phần cho cả lớp theo thời gian thực (< 200ms) và mở Đấu trường Phần V nhận bài nộp trực tiếp từ điện thoại sinh viên.

---

## Bước 1: Tạo dự án Firebase miễn phí (2 phút)

1. Truy cập [Firebase Console](https://console.firebase.google.com/) $\to$ **Create a project** (tắt Google Analytics để tạo nhanh).
2. Ở menu trái chọn **Build $\to$ Realtime Database** $\to$ **Create Database**:
   - Chọn server **Singapore (`asia-southeast1`)** để tốc độ tại Việt Nam nhanh nhất.
   - Chọn *Start in locked mode*.
3. Chuyển sang tab **Rules** của Realtime Database, mở file `firebase.rules.json` trong thư mục dự án, copy toàn bộ dán đè vào và bấm **Publish**.
4. Vào **Project Settings (icon bánh răng) $\to$ Your apps $\to$ Web (`</>`)** $\to$ đặt tên `mcdc-aeb-lab` $\to$ bấm **Register app** và giữ lại 6 thông số trong `firebaseConfig` (`apiKey`, `authDomain`, `databaseURL`, `projectId`, `storageBucket`, `appId`).

## Bước 2: Tạo 1 tài khoản Admin duy nhất (1 phút)

1. Ở menu trái chọn **Build $\to$ Authentication** $\to$ **Get started**.
2. Trong tab **Sign-in method**, bật **Email/Password** $\to$ **Save**.
3. Chuyển sang tab **Users** $\to$ bấm **Add user** $\to$ tạo 1 tài khoản cho nhóm trưởng/MC (ví dụ `admin@hus-mcdc.local` kèm mật khẩu mạnh). Không cấp mật khẩu này cho người ngoài.

## Bước 3: Deploy công khai lên Vercel (2 phút)

1. Truy cập [Vercel](https://vercel.com/) và đăng nhập bằng tài khoản GitHub (`tquang39`).
2. Bấm **Add New... $\to$ Project** $\to$ chọn repo **`mcdc-aeb-lab`** $\to$ bấm **Import**.
3. Mở mục **Environment Variables** và thêm đủ 6 biến từ Bước 1.4:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_DATABASE_URL`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_APP_ID`
4. Bấm **Deploy** và đợi ~1 phút lấy đường dẫn web chính thức (ví dụ `https://mcdc-aeb-lab.vercel.app`).

---

## Bước 4: Quy trình vận hành trong buổi thuyết trình

1. **Trước giờ lên lớp:** Mở trang web đã deploy (hoặc thêm `?admin=1` vào cuối URL), bấm **Quản trị** ở góc trên bên phải để đăng nhập tài khoản Admin, sau đó bấm nút **Reset về Phần I** trên thanh điều khiển Admin.
2. **Chiếu mã QR cho cả lớp:** Bấm nút **Mã QR** trên thanh điều hướng để chiếu mã QR lên máy chiếu (mã QR tự loại bỏ tham số `?admin=1` nên sinh viên chỉ vào chế độ khán giả).
3. **Điều khiển từ xa cực tiện:** Bạn có thể mở web trên **điện thoại của mình** và đăng nhập cùng tài khoản Admin đó để đứng điều phối từ xa — bấm **Mở phần kế tiếp & Dẫn lớp** mỗi khi chuyển sang lượt của thành viên tiếp theo mà không cần đụng vào laptop thuyết trình.
4. **Phần V (Đấu trường 8 phút):** Vũ hoặc Admin bấm **Mở Đấu trường 3:00** để đồng hồ đếm ngược chạy đồng bộ trên toàn bộ điện thoại sinh viên và nhận đáp án nộp về bảng xếp hạng trên màn chiếu theo thời gian thực.
