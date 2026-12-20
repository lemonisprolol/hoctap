# hoctap

Quỹ Đạo là website luyện Vật lý 12 học kỳ I, gồm bài tập nhiệt học và khí lý tưởng, hình minh họa, luyện theo dạng, thi thử và thống kê.

## Chạy và triển khai

Dùng Node.js 24. Chạy `npm ci`, `npm test`, `npm run build`. Khi phát triển dùng Netlify CLI với `netlify dev`. Thư mục xuất bản là `site`. Cấu hình trong `netlify.toml` triển khai cả Netlify Functions và tài nguyên tĩnh. Chỉ phục vụ thư mục site sẽ thiếu API.

1. Chọn gói Netlify Free, kết nối repo hoặc chạy `netlify deploy --prod` sau khi đăng nhập CLI.
2. Trong dự án Netlify bật Identity và giữ xác nhận email. Đăng ký tài khoản chủ trang, xác nhận rồi lấy ID từ danh sách Identity.
3. Đặt biến môi trường Functions `QUYDAO_OWNER_ID` đúng bằng ID đó và triển khai lại. Khi thiếu biến, không ai có quyền quản trị. Đăng nhập rồi mở `/admin`.
4. Dữ liệu mới lưu ở Netlify Blobs theo tài khoản. Tài khoản, dữ liệu khách và lịch sử trên tên miền cũ không tự chuyển. Không đưa dữ liệu cá nhân hoặc khóa truy cập vào Git.

## Mã nguồn

- `public` chứa ngân hàng câu hỏi, hình, phông chữ và giao diện.
- `standalone` tạo bản chạy độc lập và hỗ trợ đăng nhập bằng email.
- `netlify/functions/quydao.mjs` kiểm tra quyền, đồng bộ và tổng hợp thống kê.
- `worker` lưu giao diện gốc và API cũ dùng cho kiểm thử. `legacy` lưu phần khung cũ. Bản Netlify chỉ lấy HTML từ worker và không dùng dịch vụ ChatGPT.
- `scripts` và `drizzle` có mã kiểm thử và cấu trúc dữ liệu cũ.
