# API Contracts: Ứng dụng Team Kanban

**Feature**: [plan.md](../plan.md) | **Created**: 2025-12-31  
**Phase**: 1 - Design & Contracts

## Overview

REST API contracts cho Team Kanban application. Tất cả endpoints require authentication trừ auth endpoints.

**Base URL**: `/api` (Next.js API Routes)
**Authentication**: JWT via NextAuth.js (Bearer token in Authorization header hoặc session cookie)

## Authentication Endpoints

### POST /api/auth/register

Đăng ký tài khoản mới.

**Request Body**:

```json
{
  "email": "user@example.com",
  "password": "password123",
  "displayName": "John Doe" // optional
}
```

**Validation**:

- `email`: Valid email format, unique
- `password`: Min 8 characters
- `displayName`: Optional, max 191 characters

**Response 201 (Created)**:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890",
      "email": "user@example.com",
      "displayName": "John Doe",
      "createdAt": "2025-12-31T10:00:00.000Z"
    }
  }
}
```

**Response 400 (Bad Request)**:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email đã được sử dụng"
  }
}
```

---

### POST /api/auth/signin (NextAuth.js Credentials)

Đăng nhập.

**Request Body**:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response 200 (Success)**:

```json
{
  "user": {
    "id": "clx1234567890",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "expires": "2026-01-30T10:00:00.000Z"
}
```

**Response 401 (Unauthorized)**:

```json
{
  "error": "Email hoặc mật khẩu không đúng"
}
```

---

### POST /api/auth/forgot-password

Gửi email reset password.

**Request Body**:

```json
{
  "email": "user@example.com"
}
```

**Response 200 (Success)**:

```json
{
  "success": true,
  "message": "Email reset password đã được gửi"
}
```

**Note**: Luôn return success ngay cả khi email không tồn tại (security best practice)

---

## Team Endpoints

### GET /api/teams

Lấy danh sách teams mà user là thành viên.

**Auth**: Required

**Query Parameters**:

- `page` (optional, default: 1): Page number
- `limit` (optional, default: 20): Items per page

**Response 200**:

```json
{
  "success": true,
  "data": {
    "teams": [
      {
        "id": "clx1234567890",
        "name": "Engineering Team",
        "role": "OWNER",
        "memberCount": 5,
        "taskCount": 12,
        "createdAt": "2025-12-01T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 3,
      "totalPages": 1
    }
  }
}
```

---

### POST /api/teams

Tạo team mới.

**Auth**: Required

**Request Body**:

```json
{
  "name": "Engineering Team"
}
```

**Validation**:

- `name`: Required, max 191 characters

**Response 201 (Created)**:

```json
{
  "success": true,
  "data": {
    "team": {
      "id": "clx1234567890",
      "name": "Engineering Team",
      "ownerId": "clxuser123",
      "createdAt": "2025-12-31T10:00:00.000Z"
    }
  }
}
```

**Side Effect**: Automatically creates TeamMember entry với role OWNER cho creator.

---

### GET /api/teams/:teamId

Lấy chi tiết team.

**Auth**: Required (must be team member)

**Response 200**:

```json
{
  "success": true,
  "data": {
    "team": {
      "id": "clx1234567890",
      "name": "Engineering Team",
      "ownerId": "clxuser123",
      "createdAt": "2025-12-01T10:00:00.000Z",
      "members": [
        {
          "userId": "clxuser123",
          "role": "OWNER",
          "user": {
            "id": "clxuser123",
            "email": "alice@example.com",
            "displayName": "Alice"
          },
          "joinedAt": "2025-12-01T10:00:00.000Z"
        }
      ]
    }
  }
}
```

**Response 403 (Forbidden)**:

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền truy cập team này"
  }
}
```

---

### POST /api/teams/:teamId/members

Thêm member vào team.

**Auth**: Required (must be OWNER or ADMIN)

**Request Body**:

```json
{
  "email": "newuser@example.com",
  "role": "MEMBER" // optional, default: MEMBER
}
```

**Validation**:

- `email`: Must be registered user
- `role`: MEMBER or ADMIN (OWNER cannot be assigned)

**Response 201 (Created)**:

```json
{
  "success": true,
  "data": {
    "member": {
      "userId": "clxnewuser",
      "teamId": "clx1234567890",
      "role": "MEMBER",
      "user": {
        "id": "clxnewuser",
        "email": "newuser@example.com",
        "displayName": "New User"
      },
      "joinedAt": "2025-12-31T10:00:00.000Z"
    }
  }
}
```

**Response 400 (Bad Request)**:

```json
{
  "success": false,
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "Email này chưa đăng ký tài khoản"
  }
}
```

---

### DELETE /api/teams/:teamId/members/:userId

Xóa member khỏi team.

**Auth**: Required (must be OWNER or ADMIN, cannot remove OWNER)

**Response 200**:

```json
{
  "success": true,
  "message": "Đã xóa thành viên khỏi team"
}
```

**Response 403 (Forbidden)**:

```json
{
  "success": false,
  "error": {
    "code": "CANNOT_REMOVE_OWNER",
    "message": "Không thể xóa owner khỏi team"
  }
}
```

---

## Task Endpoints

### GET /api/teams/:teamId/tasks

Lấy danh sách tasks của team.

**Auth**: Required (must be team member)

**Query Parameters**:

- `status` (optional): Filter by TaskStatus enum
- `assigneeId` (optional): Filter by assignee

**Response 200**:

```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "clxtask123",
        "title": "Implement authentication",
        "description": "Setup NextAuth.js",
        "status": "IN_PROGRESS",
        "teamId": "clx1234567890",
        "creator": {
          "id": "clxuser123",
          "displayName": "Alice"
        },
        "assignee": {
          "id": "clxuser456",
          "displayName": "Bob"
        },
        "createdAt": "2025-12-30T10:00:00.000Z",
        "updatedAt": "2025-12-31T08:00:00.000Z"
      }
    ],
    "tasksByStatus": {
      "BACKLOG": 5,
      "TODO": 3,
      "IN_PROGRESS": 2,
      "REVIEW": 1,
      "DONE": 10
    }
  }
}
```

---

### POST /api/teams/:teamId/tasks

Tạo task mới.

**Auth**: Required (must be team member)

**Request Body**:

```json
{
  "title": "Implement authentication",
  "description": "Setup NextAuth.js with credentials provider", // optional
  "assigneeId": "clxuser456" // optional
}
```

**Validation**:

- `title`: Required, max 255 characters
- `description`: Optional, text
- `assigneeId`: Optional, must be team member

**Response 201 (Created)**:

```json
{
  "success": true,
  "data": {
    "task": {
      "id": "clxtask123",
      "title": "Implement authentication",
      "description": "Setup NextAuth.js",
      "status": "BACKLOG",
      "teamId": "clx1234567890",
      "creatorId": "clxuser123",
      "assigneeId": "clxuser456",
      "createdAt": "2025-12-31T10:00:00.000Z",
      "updatedAt": "2025-12-31T10:00:00.000Z"
    }
  }
}
```

**Side Effect**: Broadcasts `task-created` event via WebSocket to team room.

---

### GET /api/tasks/:taskId

Lấy chi tiết task.

**Auth**: Required (must be member of task's team)

**Response 200**:

```json
{
  "success": true,
  "data": {
    "task": {
      "id": "clxtask123",
      "title": "Implement authentication",
      "description": "Setup NextAuth.js",
      "status": "IN_PROGRESS",
      "teamId": "clx1234567890",
      "creator": {
        "id": "clxuser123",
        "email": "alice@example.com",
        "displayName": "Alice"
      },
      "assignee": {
        "id": "clxuser456",
        "email": "bob@example.com",
        "displayName": "Bob"
      },
      "createdAt": "2025-12-30T10:00:00.000Z",
      "updatedAt": "2025-12-31T08:00:00.000Z",
      "history": [
        {
          "id": "clxhistory1",
          "oldStatus": "TODO",
          "newStatus": "IN_PROGRESS",
          "changedBy": {
            "displayName": "Bob",
            "email": "bob@example.com"
          },
          "changedAt": "2025-12-31T08:00:00.000Z"
        }
      ]
    }
  }
}
```

---

### PATCH /api/tasks/:taskId

Cập nhật task.

**Auth**: Required (must be member of task's team)

**Request Body** (all fields optional):

```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "IN_PROGRESS",
  "assigneeId": "clxuser789"
}
```

**Response 200**:

```json
{
  "success": true,
  "data": {
    "task": {
      "id": "clxtask123",
      "title": "Updated title",
      "description": "Updated description",
      "status": "IN_PROGRESS",
      "teamId": "clx1234567890",
      "creatorId": "clxuser123",
      "assigneeId": "clxuser789",
      "createdAt": "2025-12-30T10:00:00.000Z",
      "updatedAt": "2025-12-31T10:30:00.000Z"
    }
  }
}
```

**Side Effects**:

- If `status` changed: Creates TaskStatusHistory entry
- Broadcasts `task-updated` event via WebSocket to team room

---

### DELETE /api/tasks/:taskId

Xóa task.

**Auth**: Required (must be member of task's team)

**Response 200**:

```json
{
  "success": true,
  "message": "Task đã được xóa"
}
```

**Side Effect**:

- Cascades delete TaskStatusHistory
- Broadcasts `task-deleted` event via WebSocket to team room

---

## WebSocket Events

**Connection**: Client connects to Socket.IO server tại `/api/socket`

**Authentication**: Session or JWT token passed during connection handshake

### Client → Server Events

#### `join-team`

Join team room để nhận realtime updates.

**Payload**:

```json
{
  "teamId": "clx1234567890"
}
```

**Server Response**: Socket joins room `team:clx1234567890`

---

#### `leave-team`

Leave team room.

**Payload**:

```json
{
  "teamId": "clx1234567890"
}
```

---

#### `task-editing`

Notify others that user đang chỉnh sửa task.

**Payload**:

```json
{
  "taskId": "clxtask123",
  "teamId": "clx1234567890"
}
```

**Server Broadcast**: To all members in team room (except sender)

---

### Server → Client Events

#### `task-created`

Task mới được tạo.

**Payload**:

```json
{
  "task": {
    "id": "clxtask123",
    "title": "New task",
    "status": "BACKLOG",
    "teamId": "clx1234567890",
    "creator": { "id": "clxuser123", "displayName": "Alice" },
    "createdAt": "2025-12-31T10:00:00.000Z"
  }
}
```

---

#### `task-updated`

Task được cập nhật (title, description, status, assignee).

**Payload**:

```json
{
  "task": {
    "id": "clxtask123",
    "title": "Updated title",
    "status": "IN_PROGRESS",
    "assignee": { "id": "clxuser456", "displayName": "Bob" },
    "updatedAt": "2025-12-31T10:30:00.000Z",
    "updatedBy": { "id": "clxuser123", "displayName": "Alice" }
  }
}
```

---

#### `task-deleted`

Task bị xóa.

**Payload**:

```json
{
  "taskId": "clxtask123",
  "teamId": "clx1234567890",
  "deletedBy": { "id": "clxuser123", "displayName": "Alice" }
}
```

---

#### `user-editing-task`

User khác đang chỉnh sửa task.

**Payload**:

```json
{
  "taskId": "clxtask123",
  "user": {
    "id": "clxuser456",
    "displayName": "Bob"
  }
}
```

**Client Behavior**: Hiển thị indicator "Bob đang chỉnh sửa..." trên task card

---

#### `reconnect`

Server confirms reconnection after disconnect.

**Payload**:

```json
{
  "message": "Reconnected successfully",
  "teamId": "clx1234567890"
}
```

**Client Behavior**: Refetch latest tasks để sync state

---

## Error Responses

Tất cả error responses follow consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {} // optional, for validation errors
  }
}
```

### Common Error Codes

- `UNAUTHORIZED` (401): Not authenticated
- `FORBIDDEN` (403): Authenticated but no permission
- `NOT_FOUND` (404): Resource not found
- `VALIDATION_ERROR` (400): Invalid request body/params
- `CONFLICT` (409): Resource conflict (e.g., duplicate email)
- `INTERNAL_ERROR` (500): Server error

### Validation Error Example

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "email": "Email không hợp lệ",
      "password": "Mật khẩu phải có ít nhất 8 ký tự"
    }
  }
}
```

---

## Rate Limiting

**Strategy**: Per-user rate limiting

- **Auth endpoints**: 5 requests/minute
- **Read endpoints (GET)**: 100 requests/minute
- **Write endpoints (POST/PATCH/DELETE)**: 30 requests/minute

**Response 429 (Too Many Requests)**:

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Vượt quá giới hạn request. Vui lòng thử lại sau.",
    "retryAfter": 60
  }
}
```

---

## Testing

### Example cURL Requests

**Register**:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","displayName":"Test User"}'
```

**Get Teams**:

```bash
curl http://localhost:3000/api/teams \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Create Task**:

```bash
curl -X POST http://localhost:3000/api/teams/clx1234567890/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"New task","description":"Task description"}'
```

---

## TypeScript Types

```typescript
// Shared types for API contracts

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: ApiError
}

export interface ApiError {
  code: string
  message: string
  details?: Record<string, string>
}

export interface PaginationParams {
  page?: number
  limit?: number
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

// Auth
export interface RegisterRequest {
  email: string
  password: string
  displayName?: string
}

export interface SignInRequest {
  email: string
  password: string
}

// Teams
export interface CreateTeamRequest {
  name: string
}

export interface AddMemberRequest {
  email: string
  role?: 'MEMBER' | 'ADMIN'
}

export interface TeamResponse {
  id: string
  name: string
  ownerId: string
  createdAt: string
  members?: TeamMemberResponse[]
}

export interface TeamMemberResponse {
  userId: string
  teamId: string
  role: 'OWNER' | 'ADMIN' | 'MEMBER'
  user: UserPublic
  joinedAt: string
}

// Tasks
export interface CreateTaskRequest {
  title: string
  description?: string
  assigneeId?: string
}

export interface UpdateTaskRequest {
  title?: string
  description?: string
  status?: TaskStatus
  assigneeId?: string
}

export interface TaskResponse {
  id: string
  title: string
  description?: string
  status: TaskStatus
  teamId: string
  creator: UserPublic
  assignee?: UserPublic
  createdAt: string
  updatedAt: string
  history?: TaskHistoryEntry[]
}

export interface TaskHistoryEntry {
  id: string
  oldStatus: TaskStatus
  newStatus: TaskStatus
  changedBy: UserPublic
  changedAt: string
}

export type TaskStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE'

// User
export interface UserPublic {
  id: string
  email: string
  displayName?: string
}

// WebSocket Events
export interface SocketEvent<T = any> {
  type: string
  payload: T
}

export interface TaskCreatedEvent {
  task: TaskResponse
}

export interface TaskUpdatedEvent {
  task: Partial<TaskResponse> & { id: string; updatedBy: UserPublic }
}

export interface TaskDeletedEvent {
  taskId: string
  teamId: string
  deletedBy: UserPublic
}

export interface UserEditingTaskEvent {
  taskId: string
  user: UserPublic
}
```

---

## OpenAPI Spec (Summary)

Chi tiết OpenAPI spec có thể generated từ contracts này. Sử dụng tool như `openapi-typescript` hoặc `swagger-jsdoc` để auto-generate từ Next.js API routes với JSDoc comments.

**Spec Version**: OpenAPI 3.0.3  
**Base URL**: `/api`  
**Authentication**: Bearer token (JWT)

Endpoints:

- 3 Auth endpoints
- 4 Team endpoints
- 5 Task endpoints
- 5 WebSocket events

Total: 12 REST endpoints + realtime WebSocket layer
