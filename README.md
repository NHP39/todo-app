# TaskFlow — Ứng dụng Quản lý Công việc (Todo App)

TaskFlow là ứng dụng web quản lý công việc (Full-stack MERN) phục vụ bài tập môn **Công nghệ phần mềm mới**, hỗ trợ theo dõi nhiệm vụ, hạn hoàn thành theo múi giờ Việt Nam (`Asia/Ho_Chi_Minh`), lọc/tìm kiếm/sắp xếp, xem dạng **Kanban** & **Danh sách**, và thống kê trực tiếp từ **MongoDB Atlas**.

> **Lưu ý bảo mật / Phạm vi bài tập:** Đề bài không yêu cầu đăng nhập, phân quyền hay quản lý nhiều người dùng. Đây là **bản demo sử dụng dữ liệu mẫu**, **không phù hợp để lưu trữ dữ liệu nhạy cảm hoặc dữ liệu công ty thật** khi chưa triển khai cơ chế xác thực và phân quyền.

---

## 1. Công nghệ sử dụng

**Backend (`/backend`)**
- Node.js + Express.js (JavaScript)
- MongoDB Atlas + Mongoose ODM (database `todo_app`, collection `tasks`)
- `dotenv`, `cors`, `nodemon`
- Kiến trúc MVC phân tách rõ: `config`, `models`, `utils`, `services`, `controllers`, `routes`, `middlewares`

**Frontend (`/frontend`)**
- React + Vite (JavaScript)
- Tailwind CSS v4
- Axios
- Lucide React Icons
- React Hot Toast

**Triển khai (Deployment)**
- Mã nguồn: GitHub
- Backend: Render
- Frontend: Vercel
- Cơ sở dữ liệu: MongoDB Atlas

---

## 2. Chức năng đã hoàn thiện

1. **Thêm công việc**: Form modal với tên, mô tả, hạn hoàn thành (hỗ trợ chỉ chọn ngày -> mặc định `23:59:59` giờ Việt Nam, hoặc chọn giờ cụ thể), mức độ ưu tiên (`Low`, `Medium`, `High`). Validate đầy đủ ở cả Frontend và Backend.
2. **Hiển thị danh sách công việc**: Đầy đủ tên, mô tả, ngày tạo, hạn hoàn thành, mức ưu tiên, trạng thái. Hỗ trợ 2 chế độ:
   - **List View** (bảng responsive trên desktop, card gọn trên mobile).
   - **Kanban View** gồm 3 cột tách biệt: **Chưa hoàn thành**, **Đã hoàn thành**, **Quá hạn** (công việc quá hạn *không* xuất hiện trùng trong cột Chưa hoàn thành).
3. **Cập nhật công việc**: Form điền sẵn dữ liệu cũ, chỉ cập nhật `title`, `description`, `deadline`, `priority`; tuyệt đối giữ nguyên `createdAt`.
4. **Xóa công việc**: Hộp thoại xác nhận trước khi xóa; hủy xác nhận sẽ giữ nguyên dữ liệu; xác nhận sẽ xóa trực tiếp khỏi MongoDB.
5. **Thay đổi trạng thái**: Đánh dấu hoàn thành hoặc chuyển ngược lại chưa hoàn thành, đồng bộ DB và thống kê ngay lập tức.
6. **Lọc, tìm kiếm & sắp xếp**:
   - 5 bộ lọc: **Tất cả công việc**, **Đã hoàn thành**, **Chưa hoàn thành**, **Ưu tiên cao**, **Quá hạn**.
   - Tìm kiếm theo tên công việc (debounce 300ms).
   - Sắp xếp theo ngày tạo, hạn hoàn thành hoặc độ ưu tiên (`High → Medium → Low` và ngược lại).
7. **Thống kê công việc**: 4 thẻ KPI lấy trực tiếp từ MongoDB bằng Aggregation (`Tổng số công việc`, `Đã hoàn thành`, `Chưa hoàn thành (bao gồm quá hạn)`, `Quá hạn`), không bị thay đổi theo bộ lọc danh sách và tự động cập nhật sau mọi thao tác CRUD.

> Trạng thái **quá hạn** (`isOverdue`) **không được lưu thành trường riêng trong MongoDB** mà luôn được tính toán động dựa trên `deadline < thời điểm hiện tại` và `isCompleted === false`.

---

## 3. Cấu trúc thư mục

```text
Buoi15/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # Kết nối MongoDB Atlas (dbName: todo_app)
│   │   ├── controllers/
│   │   │   └── taskController.js     # Xử lý request/response HTTP nhất quán
│   │   ├── middlewares/
│   │   │   └── errorHandler.js       # AppError, 404 handler, global error handler
│   │   ├── models/
│   │   │   └── Task.js               # Mongoose Schema (collection: tasks)
│   │   ├── routes/
│   │   │   └── taskRoutes.js         # Route /stats khai báo trước /:id
│   │   ├── services/
│   │   │   └── taskService.js        # Logic lọc, sắp xếp, thống kê, CRUD
│   │   ├── utils/
│   │   │   ├── dateUtils.js          # Xử lý múi giờ Asia/Ho_Chi_Minh & isOverdue
│   │   │   └── validators.js         # Validate ObjectId, payload, query
│   │   ├── app.js                    # Khởi tạo Express app, CORS, /api/health
│   │   └── server.js                 # Kết nối DB rồi mới listen 0.0.0.0:PORT
│   ├── tests/
│   │   ├── validators.test.js
│   │   ├── taskService.test.js
│   │   └── api.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Badges.jsx
│   │   │   ├── ConfirmDeleteModal.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── StatCards.jsx
│   │   │   ├── StateViews.jsx
│   │   │   ├── TaskFormModal.jsx
│   │   │   ├── TaskKanbanView.jsx
│   │   │   └── TaskListView.jsx
│   │   ├── hooks/
│   │   │   └── useTasks.js
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── OverviewPage.jsx
│   │   │   └── TasksPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── taskService.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   └── dateUtils.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 4. Cài đặt môi trường & MongoDB Atlas

### 4.1. Yêu cầu hệ thống
- Node.js >= 18 (khuyến nghị Node 20+)
- npm
- Tài khoản [MongoDB Atlas](https://www.mongodb.com/atlas) (gói miễn phí M0)

### 4.2. Tạo cơ sở dữ liệu MongoDB Atlas
1. Đăng nhập MongoDB Atlas → **Create a Cluster** (chọn gói **Free / M0**).
2. Vào **Database Access** → **Add New Database User**:
   - Tạo username và password mạnh (chú ý ký tự đặc biệt nếu có cần URL-encode).
   - Cấp quyền `Read and write to any database`.
3. Vào **Network Access** → **Add IP Address**:
   - Khi dev local: thêm IP hiện tại của bạn.
   - Khi deploy Render: thêm `0.0.0.0/0` (Allow Access from Anywhere) để Render kết nối được.
4. Vào **Database** → nhấn **Connect** → **Drivers (Node.js)** → sao chép chuỗi kết nối SRV và thêm tên database `todo_app` vào trước dấu `?`, ví dụ:
   ```env
   mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/todo_app?retryWrites=true&w=majority
   ```
5. Không bao giờ commit file `.env` chứa mật khẩu lên GitHub.

---

## 5. Chạy dự án ở máy local

### Bước 1: Cài đặt dependencies
```bash
# Terminal 1 - Backend
cd backend
npm install

# Terminal 2 - Frontend
cd frontend
npm install
```

### Bước 2: Tạo file biến môi trường

Tạo `backend/.env` từ `backend/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/todo_app
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Tạo `frontend/.env` từ `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### Bước 3: Khởi động Backend & Frontend
```bash
# Terminal 1 - Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 - Frontend (http://localhost:5173)
cd frontend
npm run dev
```

*(Trên Windows PowerShell nếu bị chặn `npm.ps1`, dùng `npm.cmd` thay cho `npm`.)*

### Bước 4: Chạy kiểm thử & build
```bash
# Chạy unit & API contract tests của Backend
cd backend
npm test

# Build production cho Frontend
cd frontend
npm run build
```

---

## 6. Danh sách RESTful API

Mọi API trả về JSON nhất quán:
```json
{
  "success": true,
  "message": "Mô tả kết quả",
  "data": {}
}
```

| Method | Endpoint | Mô tả | Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Kiểm tra trạng thái Backend & kết nối MongoDB | `200` |
| `GET` | `/api/tasks` | Lấy danh sách công việc (hỗ trợ `filter`, `search`, `sortBy`) | `200`, `400`, `500` |
| `GET` | `/api/tasks/stats` | Lấy thống kê tổng thể từ MongoDB (khai báo trước `/:id`) | `200`, `500` |
| `GET` | `/api/tasks/:id` | Lấy chi tiết công việc theo ObjectId | `200`, `400`, `404`, `500` |
| `POST` | `/api/tasks` | Tạo công việc mới | `201`, `400`, `500` |
| `PUT` | `/api/tasks/:id` | Cập nhật `title`, `description`, `deadline`, `priority` (không đổi `createdAt`) | `200`, `400`, `404`, `500` |
| `PATCH` | `/api/tasks/:id/status` | Cập nhật `isCompleted` (`true` / `false`) | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/tasks/:id` | Xóa công việc khỏi MongoDB | `200`, `400`, `404`, `500` |

### Query Parameters cho `GET /api/tasks`
- `filter`: `all` | `completed` | `pending` | `high` | `overdue`
- `search`: chuỗi tìm kiếm không phân biệt hoa thường theo `title`
- `sortBy`: `createdAt_desc` (mặc định) | `createdAt_asc` | `deadline_asc` | `deadline_desc` | `priority_desc` | `priority_asc`

### Ví dụ payload `POST /api/tasks`
```json
{
  "title": "Hoàn thiện báo cáo môn CNPMM",
  "description": "Đính kèm ảnh chụp màn hình và link deploy",
  "deadline": "2026-12-31",
  "priority": "High"
}
```
> Nếu `deadline` chỉ truyền `YYYY-MM-DD`, Backend tự quy ước thành `23:59:59.999+07:00` (cuối ngày theo múi giờ Việt Nam).

---

## 7. Đưa mã nguồn lên GitHub

```bash
git init
git add .
git status   # Đảm bảo KHÔNG có backend/.env hay frontend/.env trong danh sách!
git commit -m "feat: build complete TaskFlow todo app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## 8. Triển khai Backend lên Render

1. Đăng nhập [Render](https://render.com) → **New +** → **Web Service**.
2. Kết nối repository GitHub chứa dự án.
3. Cấu hình thông số:
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm ci`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Vào mục **Environment Variables**, thêm:
   - `MONGODB_URI`: chuỗi kết nối MongoDB Atlas (có `/todo_app`)
   - `CLIENT_URL`: URL Frontend trên Vercel (VD: `https://taskflow-xxx.vercel.app`) — *không* có dấu `/` ở cuối
   - `NODE_ENV`: `production`
   *(Render tự cấp biến `PORT`, code đã bind `0.0.0.0`.)*
5. Nhấn **Create Web Service** và đợi deploy thành công.
6. Kiểm tra: mở `https://<render-url>.onrender.com/api/health` → thấy `"success": true` và `"database": "connected"`.

---

## 9. Triển khai Frontend lên Vercel

1. Đăng nhập [Vercel](https://vercel.com) → **Add New…** → **Project** → chọn repository GitHub.
2. Cấu hình thông số:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Thêm **Environment Variable**:
   - `VITE_API_URL`: `https://<render-url>.onrender.com/api` *(phải kết thúc bằng `/api`)*
4. Nhấn **Deploy**.
5. Sau khi Vercel cấp URL production (ví dụ `https://taskflow-demo.vercel.app`), quay lại **Render → Environment Variables**, cập nhật `CLIENT_URL` thành đúng URL Vercel đó và để Render redeploy.

*(Nếu cần hỗ trợ nhiều origin như local + production, `CLIENT_URL` chấp nhận danh sách cách nhau bởi dấu phẩy, ví dụ: `https://taskflow-demo.vercel.app,http://localhost:5173`.)*

---

## 10. Kiểm thử sau triển khai (Checklist)

- [ ] `GET https://<render-url>/api/health` trả `200`, `database: "connected"`.
- [ ] Mở URL Vercel không bị lỗi CORS trong DevTools Console.
- [ ] Thêm công việc mới → refresh trang (`F5`) → công việc vẫn còn nguyên.
- [ ] Thử nhập tên trống hoặc thiếu hạn → báo lỗi validate ở Frontend.
- [ ] Chuyển đổi giữa **Kanban View** và **List View**: công việc quá hạn chỉ nằm trong cột **Quá hạn**, không trùng trong **Chưa hoàn thành**.
- [ ] Đánh dấu hoàn thành và mở lại công việc → 4 thẻ thống kê cập nhật đúng.
- [ ] Cập nhật công việc → kiểm tra `createdAt` giữ nguyên.
- [ ] Nhấn Xóa → thử bấm **Hủy bỏ** (không bị xóa) → nhấn Xóa → **Xác nhận xóa** (mất khỏi DB).
- [ ] Thử đủ 5 bộ lọc (`Tất cả`, `Hoàn thành`, `Chưa hoàn thành`, `Ưu tiên cao`, `Quá hạn`), tìm kiếm và sắp xếp.
- [ ] Kiểm tra hiển thị trên desktop, tablet và mobile.

---

## 11. Xử lý lỗi thường gặp

| Triệu chứng | Nguyên nhân phổ biến | Cách khắc phục |
| :--- | :--- | :--- |
| Lỗi `CORS: Origin ... không được phép` | `CLIENT_URL` trên Render sai domain hoặc thừa dấu `/` | Cập nhật `CLIENT_URL` khớp chính xác URL Vercel (vd `https://app.vercel.app`), redeploy Render. |
| Backend báo `Thiếu biến môi trường MONGODB_URI` | Chưa tạo `backend/.env` hoặc chưa set biến trên Render | Copy từ `.env.example` và điền URI thật. |
| Lỗi kết nối MongoDB Atlas timeout | Chưa whitelist IP trên Atlas hoặc sai mật khẩu | Thêm `0.0.0.0/0` vào Network Access, kiểm tra lại user/password và URL-encode ký tự đặc biệt. |
| Frontend gọi nhầm `http://localhost:5000/api` trên Vercel | Thiếu biến `VITE_API_URL` hoặc quên redeploy sau khi thêm | Thêm `VITE_API_URL=https://<render-url>/api` trên Vercel rồi chọn **Redeploy**. |
| Lần đầu mở app tải chậm ~30-50s | Render Free tier tự ngủ khi không có request | Chờ Render thức dậy; có thể truy cập `/api/health` trước để khởi động service. |
| PowerShell báo lỗi `npm.ps1 cannot be loaded` | Execution policy mặc định của Windows | Dùng `npm.cmd` thay cho `npm` hoặc chạy bằng Command Prompt / Git Bash. |

