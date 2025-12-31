# Feature Specification: Ứng dụng Team Kanban

**Feature Branch**: `001-team-kanban-app`  
**Created**: 2025-12-31  
**Status**: Draft  
**Input**: User description: "Web team kanban application với authentication (login, register, forgot password), team management (tạo team và add member), home page hiển thị các team, và team detail page với kanban board để quản lý và theo dõi công việc của team"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Quản lý công việc trên Kanban Board (Priority: P1)

Là thành viên team, tôi muốn xem và di chuyển các task trên bảng Kanban để theo dõi tiến độ công việc của nhóm theo thời gian thực.

**Why this priority**: Đây là chức năng cốt lõi của ứng dụng - quản lý và hiển thị công việc theo dạng Kanban. Không có chức năng này thì ứng dụng không có giá trị.

**Independent Test**: Có thể test độc lập bằng cách tạo một team với vài tasks, sau đó di chuyển tasks giữa các cột (Backlog → To Do → In Progress → Review → Done) và quan sát thay đổi realtime.

**Acceptance Scenarios**:

1. **Given** tôi đang ở trang team detail, **When** tôi kéo một task từ cột "To Do" sang "In Progress", **Then** task di chuyển sang cột mới ngay lập tức và tất cả thành viên khác cũng thấy thay đổi
2. **Given** tôi đang xem board và có thành viên khác di chuyển task, **When** thay đổi xảy ra, **Then** tôi thấy task di chuyển realtime mà không cần refresh trang
3. **Given** tôi click vào một task, **When** modal chi tiết task hiển thị, **Then** tôi có thể xem và chỉnh sửa thông tin task (tiêu đề, mô tả, người được assign, trạng thái)
4. **Given** tôi đang ở trang team detail, **When** tôi click nút "Thêm Task", **Then** form tạo task mới hiển thị và sau khi submit, task mới xuất hiện ở cột Backlog
5. **Given** tôi click vào nút xóa task, **When** confirm xóa, **Then** task biến mất khỏi board và tất cả thành viên khác cũng thấy thay đổi

---

### User Story 2 - Đăng nhập và xác thực (Priority: P2)

Là người dùng, tôi cần đăng ký tài khoản và đăng nhập để truy cập vào hệ thống quản lý công việc của team.

**Why this priority**: Cần có authentication để phân quyền và bảo mật dữ liệu team. Tuy nhiên có thể phát triển sau chức năng Kanban board (dùng mock user để test P1 trước).

**Independent Test**: Có thể test độc lập bằng cách truy cập trang login, register, và forgot password mà không cần các chức năng team/kanban đã hoàn thành.

**Acceptance Scenarios**:

1. **Given** tôi ở trang register, **When** tôi điền email/password hợp lệ và submit, **Then** tài khoản được tạo và tôi được redirect đến trang login
2. **Given** tôi ở trang login với tài khoản đã đăng ký, **When** tôi nhập đúng email/password, **Then** tôi được chuyển đến trang home hiển thị danh sách teams
3. **Given** tôi ở trang login, **When** tôi nhập sai password, **Then** hiển thị thông báo lỗi "Email hoặc mật khẩu không đúng"
4. **Given** tôi ở trang forgot password, **When** tôi nhập email đã đăng ký, **Then** hệ thống gửi link reset password qua email
5. **Given** tôi chưa đăng nhập, **When** tôi cố truy cập trang home hoặc team detail, **Then** tôi bị redirect về trang login

---

### User Story 3 - Tạo và quản lý Team (Priority: P3)

Là người dùng, tôi muốn tạo team mới và mời thành viên vào team để cùng làm việc.

**Why this priority**: Cần có team để tổ chức công việc nhưng có thể phát triển sau authentication. Trong giai đoạn đầu có thể dùng team mặc định để test.

**Independent Test**: Có thể test độc lập bằng cách đăng nhập, tạo team mới, thêm member, và xem danh sách teams trên trang home.

**Acceptance Scenarios**:

1. **Given** tôi đã đăng nhập và ở trang home, **When** tôi click "Tạo Team Mới", **Then** form tạo team hiển thị
2. **Given** tôi ở form tạo team, **When** tôi nhập tên team và submit, **Then** team mới được tạo và tôi là owner, sau đó redirect đến trang team detail
3. **Given** tôi là owner/admin của team, **When** tôi click "Thêm Thành Viên", **Then** form nhập email thành viên hiển thị
4. **Given** tôi nhập email người dùng đã đăng ký, **When** tôi submit, **Then** người đó được thêm vào team và có thể truy cập board
5. **Given** tôi ở trang home, **When** trang load, **Then** hiển thị danh sách tất cả teams mà tôi là thành viên

---

### User Story 4 - Hiển thị danh sách Teams (Priority: P4)

Là người dùng, tôi muốn xem danh sách tất cả teams mà tôi tham gia để dễ dàng chuyển đổi giữa các team.

**Why this priority**: Trang home cần thiết để navigation nhưng có thể đơn giản trong MVP - chỉ cần list các team và link đến team detail.

**Independent Test**: Có thể test độc lập bằng cách đăng nhập, xem trang home hiển thị list teams, và click vào team để vào team detail page.

**Acceptance Scenarios**:

1. **Given** tôi đã đăng nhập, **When** tôi vào trang home, **Then** hiển thị danh sách tất cả teams tôi tham gia (tên team, số thành viên, số tasks)
2. **Given** tôi ở trang home, **When** tôi click vào một team card, **Then** chuyển đến trang team detail với kanban board
3. **Given** tôi chưa tham gia team nào, **When** tôi vào trang home, **Then** hiển thị thông báo "Bạn chưa có team nào" và nút "Tạo Team Mới"

---

### Edge Cases

- **Xung đột dữ liệu realtime**: Điều gì xảy ra khi 2 người cùng di chuyển một task đến 2 cột khác nhau cùng lúc?
  - Hệ thống áp dụng last-write-wins và hiển thị indicator "Task được cập nhật bởi [user name]"
- **Mất kết nối mạng**: Người dùng mất kết nối internet khi đang làm việc với board?
  - Hiển thị banner "Mất kết nối - đang thử kết nối lại" và tự động retry mỗi 3 giây
  - Queue các thay đổi local và sync khi reconnect
- **Email không tồn tại khi thêm member**: Người dùng nhập email chưa đăng ký khi thêm member vào team?
  - Hiển thị lỗi "Email này chưa đăng ký tài khoản"
- **Giới hạn số lượng**: Có giới hạn số lượng tasks/teams/members không?
  - Ban đầu: không giới hạn, nhưng performance test với 50 tasks đồng thời (theo constitution)
- **Quyền hạn**: Thành viên bình thường có thể xóa task hay chỉ owner/admin?
  - Tất cả thành viên có thể tạo/sửa/xóa tasks, chỉ owner/admin mới thêm/xóa members

## Requirements _(mandatory)_

### Functional Requirements

**Authentication & User Management:**

- **FR-001**: Hệ thống PHẢI cho phép người dùng đăng ký tài khoản với email và password
- **FR-002**: Hệ thống PHẢI validate email format và yêu cầu password tối thiểu 8 ký tự
- **FR-003**: Hệ thống PHẢI cho phép người dùng đăng nhập bằng email/password
- **FR-004**: Hệ thống PHẢI cung cấp chức năng forgot password (gửi link reset qua email)
- **FR-005**: Hệ thống PHẢI redirect người dùng chưa đăng nhập về trang login

**Team Management:**

- **FR-006**: Hệ thống PHẢI cho phép người dùng tạo team mới (người tạo là owner)
- **FR-007**: Hệ thống PHẢI cho phép owner/admin thêm thành viên vào team bằng email
- **FR-008**: Hệ thống PHẢI hiển thị danh sách tất cả teams mà user là thành viên
- **FR-009**: Hệ thống PHẢI cho phép owner/admin xóa thành viên khỏi team
- **FR-010**: Hệ thống PHẢI phân biệt role: Owner (tạo team), Admin (được promote), Member (thành viên thường)

**Kanban Board & Task Management:**

- **FR-011**: Hệ thống PHẢI hiển thị kanban board với 5 cột: Backlog, To Do, In Progress, Review, Done
- **FR-012**: Hệ thống PHẢI cho phép kéo thả (drag-and-drop) task giữa các cột
- **FR-013**: Hệ thống PHẢI cho phép thành viên tạo task mới với tiêu đề, mô tả, và assign cho thành viên
- **FR-014**: Hệ thống PHẢI cho phép thành viên xem chi tiết task (modal hoặc sidebar)
- **FR-015**: Hệ thống PHẢI cho phép thành viên chỉnh sửa thông tin task (tiêu đề, mô tả, assignee, trạng thái)
- **FR-016**: Hệ thống PHẢI cho phép thành viên xóa task
- **FR-017**: Hệ thống PHẢI lưu lịch sử thay đổi trạng thái của task (audit trail)

**Realtime Synchronization:**

- **FR-018**: Hệ thống PHẢI đồng bộ thay đổi task realtime cho tất cả thành viên đang online
- **FR-019**: Hệ thống PHẢI hiển thị indicator khi có người khác đang chỉnh sửa cùng task
- **FR-020**: Hệ thống PHẢI xử lý xung đột khi nhiều người cùng thao tác (last-write-wins)
- **FR-021**: Hệ thống PHẢI tự động reconnect khi mất kết nối và sync lại dữ liệu

**Data Persistence:**

- **FR-022**: Hệ thống PHẢI lưu trữ thông tin user (email, password hash, tên)
- **FR-023**: Hệ thống PHẢI lưu trữ thông tin team (tên, members, roles)
- **FR-024**: Hệ thống PHẢI lưu trữ thông tin task (tiêu đề, mô tả, trạng thái, assignee, timestamps)
- **FR-025**: Hệ thống PHẢI lưu lịch sử thay đổi trạng thái task

### Key Entities

- **User**: Đại diện người dùng trong hệ thống
  - Attributes: id, email, password_hash, display_name, created_at
  - Relationships: Có thể là thành viên của nhiều Teams
- **Team**: Đại diện nhóm làm việc
  - Attributes: id, name, created_at, owner_id
  - Relationships: Có nhiều Members, có nhiều Tasks
- **TeamMember**: Liên kết giữa User và Team với role
  - Attributes: user_id, team_id, role (owner/admin/member), joined_at
- **Task**: Đại diện công việc cần làm
  - Attributes: id, title, description, status, assignee_id, team_id, created_at, updated_at
  - Relationships: Thuộc về một Team, được assign cho một User (optional), có nhiều StatusHistory
- **TaskStatusHistory**: Lưu lịch sử thay đổi trạng thái
  - Attributes: id, task_id, old_status, new_status, changed_by_user_id, changed_at

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Người dùng có thể hoàn thành đăng ký tài khoản trong vòng 1 phút
- **SC-002**: Người dùng có thể tạo team và thêm thành viên đầu tiên trong vòng 2 phút
- **SC-003**: Thay đổi task (di chuyển/sửa/xóa) được đồng bộ đến tất cả clients trong vòng 1 giây
- **SC-004**: Hệ thống hỗ trợ tối thiểu 50 tasks hiển thị đồng thời mà không giảm performance (frame rate ≥ 30fps cho drag-drop)
- **SC-005**: API response time P95 < 500ms cho các thao tác CRUD cơ bản
- **SC-006**: Trang load ban đầu hoàn thành trong < 3 giây với kết nối internet bình thường
- **SC-007**: 90% người dùng hoàn thành thành công luồng tạo task và di chuyển task ở lần thử đầu tiên
- **SC-008**: Hệ thống tự động reconnect thành công trong 95% trường hợp mất kết nối tạm thời (< 30 giây)

## Assumptions

- Người dùng sử dụng laptop/desktop với độ phân giải tối thiểu 1366x768px
- Người dùng có kết nối internet ổn định cho realtime sync
- Email service (SMTP) đã được cấu hình sẵn cho chức năng forgot password
- Mỗi team có quy mô nhỏ đến trung bình (< 20 thành viên, < 100 tasks)
- Người dùng sử dụng browser hiện đại hỗ trợ WebSocket (Chrome, Firefox, Edge, Safari phiên bản gần nhất)
- Không cần hỗ trợ mobile trong phiên bản đầu tiên

## Out of Scope

- Responsive design cho mobile/tablet
- Notifications (email/push) khi có thay đổi task
- Comments/discussion trên task
- File attachments cho task
- Advanced features: labels, priorities, due dates, time tracking
- Team templates hoặc workflow customization
- Export/import data
- Integration với các công cụ khác (Slack, Jira, etc.)
- Advanced search/filtering tasks
- Dashboard/analytics/reporting
