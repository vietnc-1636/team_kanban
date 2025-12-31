<!--
Sync Impact Report (Constitution v1.1.0)
=========================================
Version Change: 1.0.0 → 1.1.0
Modified Principles: None
Modified Sections:
  - Yêu cầu kỹ thuật > Stack công nghệ (MINOR update)
    * Framework: Next.js 14+ với TypeScript (App Router, API Routes/Route Handlers)
    * Realtime: WebSocket (Socket.IO hoặc native WebSocket API)
    * Database: MySQL 8.0+, Redis (tùy chọn)
    * Authentication: NextAuth.js (Auth.js) với session-based hoặc JWT strategy
Templates Status:
  ✅ plan-template.md - Compatible (no changes needed)
  ✅ spec-template.md - Compatible (no changes needed)
  ✅ tasks-template.md - Compatible (no changes needed)
Rationale: MINOR bump because tech stack specification was materially expanded
with concrete versions and implementation choices, providing clearer guidance
for development without changing core principles.
Follow-up TODOs: None
-->

# Team Kanban Constitution

## Nguyên tắc cốt lõi

### I. Tập trung vào trải nghiệm Desktop

Ứng dụng PHẢI được thiết kế và tối ưu cho màn hình laptop/desktop với độ phân giải tối thiểu 1366x768px.

- Không hỗ trợ giao diện mobile (responsive cho màn hình < 1024px không bắt buộc)
- Tận dụng không gian màn hình lớn cho hiển thị đa cột và thông tin chi tiết
- Hỗ trợ các phím tắt (keyboard shortcuts) cho thao tác nhanh
- Drag-and-drop PHẢI hoạt động mượt mà với chuột

**Lý do**: Tập trung nguồn lực vào trải nghiệm chính, tránh phức tạp hóa không cần thiết.

### II. Quản lý trạng thái công việc rõ ràng

Mọi công việc (task) PHẢI có trạng thái minh bạch và luồng chuyển đổi trạng thái rõ ràng.

- Các cột trạng thái mặc định: Backlog → To Do → In Progress → Review → Done
- Mỗi task chỉ thuộc về MỘT trạng thái tại một thời điểm
- Lịch sử thay đổi trạng thái PHẢI được lưu lại (audit trail)
- Chuyển trạng thái chỉ theo luồng cho phép (không được skip hoặc lùi nếu không có lý do)

**Lý do**: Đảm bảo tính minh bạch và truy vết công việc trong nhóm.

### III. Dữ liệu đồng bộ realtime (BẮT BUỘC)

Mọi thay đổi dữ liệu PHẢI được đồng bộ ngay lập tức cho tất cả người dùng đang online.

- Khi một thành viên di chuyển task, các thành viên khác thấy ngay lập tức
- Hiển thị indicator khi có người khác đang chỉnh sửa cùng task
- Xử lý conflict khi nhiều người thao tác đồng thời
- Timeout và retry mechanism cho mất kết nối

**Lý do**: Tránh xung đột dữ liệu và đảm bảo phối hợp làm việc nhóm hiệu quả.

### IV. Kiểm thử chức năng cốt lõi

Tất cả các chức năng cốt lõi PHẢI có test coverage.

- Test bắt buộc: Tạo/sửa/xóa task, di chuyển task giữa các cột, phân quyền người dùng
- Unit tests cho business logic
- Integration tests cho API endpoints quan trọng
- E2E tests cho luồng người dùng chính (tạo board → thêm task → di chuyển task)

**Lý do**: Đảm bảo chất lượng và tránh regression khi mở rộng tính năng.

### V. Đơn giản và hiệu năng

Ưu tiên giải pháp đơn giản, tránh over-engineering.

- Không thêm tính năng nếu không có yêu cầu rõ ràng (YAGNI)
- Tải trang ban đầu PHẢI < 3 giây với kết nối bình thường
- Drag-and-drop PHẢI có frame rate ≥ 30fps
- Hạn chế dependencies bên ngoài, chỉ dùng library khi thật sự cần thiết

**Lý do**: Giữ codebase dễ bảo trì và trải nghiệm người dùng mượt mà.

## Yêu cầu kỹ thuật

### Stack công nghệ

- **Framework**: Next.js 14+ với TypeScript (App Router, API Routes/Route Handlers)
- **Realtime**: WebSocket (Socket.IO hoặc native WebSocket API) cho đồng bộ dữ liệu
- **Database**: MySQL 8.0+ cho dữ liệu chính, Redis cho caching (tùy chọn)
- **Authentication**: NextAuth.js (Auth.js) với session-based hoặc JWT strategy

### Bảo mật

- PHẢI có authentication và authorization cho mọi API endpoint
- Chỉ thành viên trong board mới được xem và thao tác
- Sanitize input để tránh XSS và SQL injection
- HTTPS bắt buộc cho môi trường production

### Hiệu năng

- API response time: P95 < 500ms cho các thao tác CRUD cơ bản
- Hỗ trợ tối thiểu 50 tasks hiển thị đồng thời mà không giảm performance
- Lazy loading cho danh sách tasks dài

## Quy trình phát triển

### Quy trình code review

- Mọi thay đổi code PHẢI qua pull request và review bởi ít nhất 1 người khác
- PR PHẢI có mô tả rõ ràng: làm gì, tại sao, test như thế nào
- CI PHẢI pass (tests, linting) trước khi merge

### Tiêu chuẩn chất lượng

- Code PHẢI tuân thủ style guide của team (ESLint/Prettier cho JS/TS)
- Functions/components PHẢI có comment/documentation cho logic phức tạp
- Mọi bug fix PHẢI đi kèm test case tái hiện bug

### Deployment

- Sử dụng version control (Git) với branching strategy rõ ràng
- Staging environment cho testing trước khi lên production
- Rollback plan PHẢI có sẵn cho mỗi deployment

## Quản trị

Constitution này là tài liệu cao nhất quy định cách phát triển Team Kanban application.

**Quy tắc tuân thủ**:

- Tất cả pull requests PHẢI verify compliance với các nguyên tắc trong constitution
- Mọi exception/deviation PHẢI được document và justify rõ ràng
- Khi có conflict giữa constitution và yêu cầu mới, ưu tiên thảo luận và amend constitution

**Quy trình sửa đổi**:

- Đề xuất thay đổi PHẢI có lý do rõ ràng và ví dụ cụ thể
- Thảo luận với toàn team trước khi approve
- Version bump theo semantic versioning:
  - MAJOR: Thay đổi nguyên tắc cốt lõi hoặc xóa bỏ principle
  - MINOR: Thêm nguyên tắc mới hoặc mở rộng yêu cầu
  - PATCH: Làm rõ wording, sửa typo, cải thiện không đổi nghĩa

**Tài liệu tham khảo**:

- Sử dụng templates trong `.specify/templates/` cho spec, plan, và tasks
- Tuân thủ constitution check trong plan-template.md trước khi bắt đầu feature mới

**Version**: 1.1.0 | **Ratified**: 2025-12-31 | **Last Amended**: 2025-12-31
