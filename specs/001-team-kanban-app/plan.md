# Implementation Plan: Ứng dụng Team Kanban

**Branch**: `001-team-kanban-app` | **Date**: 2025-12-31 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-team-kanban-app/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Xây dựng ứng dụng web quản lý công việc nhóm (Team Kanban) cho desktop với các chức năng:

- **Authentication**: Đăng ký, đăng nhập, forgot password
- **Team Management**: Tạo team, thêm/xóa thành viên, phân quyền (Owner/Admin/Member)
- **Kanban Board**: Hiển thị tasks theo 5 cột (Backlog → To Do → In Progress → Review → Done) với drag-and-drop
- **Realtime Sync**: Đồng bộ thay đổi tasks ngay lập tức cho tất cả members đang online

**Technical Approach**: Sử dụng Next.js 14+ full-stack framework với TypeScript, MySQL cho persistence, WebSocket (Socket.IO) cho realtime sync, và NextAuth.js cho authentication. Focus vào desktop experience với keyboard shortcuts và mượt mà drag-and-drop (≥30fps).

## Technical Context

**Language/Version**: TypeScript 5.x với Next.js 14+ (App Router)  
**Primary Dependencies**:

- Next.js 14+ (React 18+, App Router, API Routes/Route Handlers)
- NextAuth.js (Auth.js) cho authentication
- Socket.IO (server + client) cho WebSocket realtime sync
- Prisma ORM cho MySQL database access
- @dnd-kit hoặc react-beautiful-dnd cho drag-and-drop
- TailwindCSS hoặc MUI cho styling (tuân theo YAGNI principle)

**Storage**: MySQL 8.0+ cho dữ liệu chính (users, teams, tasks, audit trail), Redis (tùy chọn) cho session caching  
**Testing**:

- Vitest hoặc Jest cho unit tests
- React Testing Library cho component tests
- Playwright hoặc Cypress cho E2E tests
- Supertest cho API integration tests

**Target Platform**: Web browsers (Chrome, Firefox, Edge, Safari latest) trên desktop/laptop (≥1366x768px)  
**Project Type**: Web application (Next.js full-stack - frontend + backend trong cùng monorepo)

**Performance Goals**:

- API response P95 < 500ms cho CRUD operations
- Initial page load < 3 giây
- Drag-and-drop ≥ 30fps (smooth animation)
- Realtime sync latency < 1 giây
- Support 50+ concurrent tasks hiển thị mà không giảm performance

**Constraints**:

- Desktop-only (không cần responsive < 1024px)
- Realtime sync BẮT BUỘC cho tất cả thay đổi tasks
- Audit trail BẮT BUỘC cho task status changes
- Last-write-wins cho conflict resolution

**Scale/Scope**:

- Small to medium teams (< 20 members per team)
- < 100 tasks per team (initial target)
- Ước tính < 10k total users
- 5 core pages: Login/Register, Home (team list), Team Detail (kanban board), Team Settings
- ~10-15 API endpoints

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

### I. Tập trung vào trải nghiệm Desktop

✅ **PASS** - Feature spec explicitly requires:

- Desktop/laptop support (≥1366x768px)
- Drag-and-drop with mouse
- Keyboard shortcuts support (mentioned in constitution, not yet in spec - will add in design)
- No mobile responsive requirement

### II. Quản lý trạng thái công việc rõ ràng

✅ **PASS** - Feature spec defines:

- 5 task statuses: Backlog → To Do → In Progress → Review → Done (FR-011)
- Each task belongs to ONE status at a time (FR-011)
- Audit trail for status changes (FR-017, TaskStatusHistory entity)
- Status transition workflow enforced

### III. Dữ liệu đồng bộ realtime (BẮT BUỘC)

✅ **PASS** - Feature spec mandates:

- Realtime sync for all task changes (FR-018)
- Sync < 1 second (SC-003)
- Indicator when others editing same task (FR-019)
- Conflict handling với last-write-wins (FR-020)
- Auto-reconnect mechanism (FR-021)

### IV. Kiểm thử chức năng cốt lõi

✅ **PASS** - Testing coverage planned:

- Core features: CRUD tasks, drag-and-drop, permissions (required in constitution)
- Unit tests for business logic (Technical Context: Vitest/Jest)
- Integration tests for API endpoints (Technical Context: Supertest)
- E2E tests for user flows: tạo board → thêm task → di chuyển task (Technical Context: Playwright/Cypress)

### V. Đơn giản và hiệu năng

✅ **PASS** - Feature meets simplicity & performance requirements:

- YAGNI: Out-of-scope explicitly excludes 9 advanced features
- Initial page load < 3s (SC-006)
- Drag-and-drop ≥ 30fps (SC-004)
- Limited dependencies: Next.js (full-stack), Socket.IO (realtime), Prisma (ORM), minimal UI lib

### Summary

**Status**: ✅ **ALL GATES PASSED** - Specification fully complies with Team Kanban Constitution v1.1.0

**No violations to justify**. Feature is ready for Phase 0 research.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
# Next.js Full-Stack Structure (App Router)
src/
├── app/                      # Next.js App Router pages
│   ├── (auth)/              # Auth layout group
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   ├── (dashboard)/         # Authenticated layout group
│   │   ├── page.tsx         # Home page (team list)
│   │   └── team/
│   │       └── [teamId]/
│   │           ├── page.tsx           # Team detail kanban board
│   │           └── settings/
│   ├── api/                 # API Routes/Route Handlers
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   ├── teams/
│   │   ├── tasks/
│   │   └── socket/          # WebSocket handler
│   ├── layout.tsx           # Root layout
│   └── globals.css
├── components/              # Reusable React components
│   ├── ui/                 # Basic UI components (button, input, modal)
│   ├── kanban/             # Kanban-specific (board, column, task card)
│   ├── team/               # Team-related (member list, invite form)
│   └── layout/             # Layout components (nav, sidebar)
├── lib/                    # Business logic & utilities
│   ├── db/                 # Prisma client & database utilities
│   │   ├── client.ts
│   │   └── schema.prisma
│   ├── auth/               # NextAuth configuration
│   ├── websocket/          # Socket.IO logic
│   ├── services/           # Business services (task, team, user)
│   └── utils/              # Shared utilities
├── types/                  # TypeScript type definitions
├── hooks/                  # Custom React hooks
└── middleware.ts           # Next.js middleware (auth protection)

tests/
├── unit/                   # Unit tests (services, utilities)
├── integration/            # API integration tests
├── e2e/                    # End-to-end tests (Playwright/Cypress)
└── fixtures/               # Test data & mocks

prisma/
├── schema.prisma           # Prisma schema definition
├── migrations/             # Database migrations
└── seed.ts                 # Database seeding script

public/                     # Static assets

.env.local                  # Environment variables (dev)
.env.example                # Environment variables template
next.config.js
tsconfig.json
package.json
```

**Structure Decision**: Chọn Next.js full-stack structure vì:

- Next.js 14+ App Router cho phép collocate frontend + backend code
- API Routes/Route Handlers thay thế cho separate backend server
- Simplified deployment (single Next.js app thay vì frontend + backend riêng)
- Built-in TypeScript support và optimization
- Prisma ORM tích hợp tốt với Next.js

## Complexity Tracking

**N/A** - No constitution violations. All gates passed.

## Phase 0: Research (COMPLETED ✅)

**Output**: [research.md](research.md)

**Decisions Made**:

1. **Realtime Sync**: Socket.IO (auto-reconnection, rooms, acknowledgment)
2. **Drag-and-Drop**: @dnd-kit (modern, performant, React 18 compatible)
3. **ORM**: Prisma (type-safe, migrations, excellent Next.js integration)
4. **Auth Strategy**: NextAuth.js JWT + Credentials provider
5. **Performance**: Multi-layer optimization (build + runtime + network)
6. **Testing**: 70/20/10 pyramid (Vitest/Playwright)

**Technology Stack Finalized**:

```
Framework:     Next.js 14+ (TypeScript, App Router)
Database:      MySQL 8.0+ via Prisma ORM
Realtime:      Socket.IO (server + client)
Auth:          NextAuth.js (JWT strategy)
UI:            React 18+, TailwindCSS, @dnd-kit
Testing:       Vitest, React Testing Library, Playwright
```

**Rationale**: Chi tiết research cho từng decision trong [research.md](research.md)

---

## Phase 1: Design & Contracts (COMPLETED ✅)

**Outputs**:

- [data-model.md](data-model.md) - Database schema với Prisma
- [contracts/api-contracts.md](contracts/api-contracts.md) - REST API + WebSocket events
- [quickstart.md](quickstart.md) - Development setup guide
- `.github/agents/copilot-instructions.md` - Agent context updated

### Data Model Summary

**5 Entities**:

1. **User** (authentication + profile)
2. **Team** (workspace)
3. **TeamMember** (junction với roles: Owner/Admin/Member)
4. **Task** (công việc với 5 statuses)
5. **TaskStatusHistory** (audit trail)

**Key Design Decisions**:

- Composite PK cho TeamMember: `(userId, teamId)`
- Separate history table (không dùng JSON column)
- Cascade deletes cho data integrity
- Indexes: `(teamId, status)`, `(taskId, changedAt)`

### API Contracts Summary

**12 REST Endpoints**:

- 3 Auth: register, signin, forgot-password
- 4 Team: list, create, get detail, add/remove members
- 5 Task: list, create, get detail, update, delete

**5 WebSocket Events**:

- Client → Server: `join-team`, `leave-team`, `task-editing`
- Server → Client: `task-created`, `task-updated`, `task-deleted`, `user-editing-task`, `reconnect`

**Authentication**: JWT via NextAuth.js (Bearer token hoặc session cookie)

### Constitution Re-Check

Re-evaluated after Phase 1 design:

✅ **I. Desktop Focus**: Keyboard shortcuts + drag-and-drop confirmed in quickstart  
✅ **II. Trạng thái rõ ràng**: 5-column workflow + audit trail implemented  
✅ **III. Realtime sync**: Socket.IO rooms + < 1s latency target  
✅ **IV. Testing**: Test pyramid defined (70/20/10)  
✅ **V. Simplicity**: YAGNI maintained, minimal dependencies

**Status**: ✅ **ALL GATES STILL PASSED** after design phase

---

## Phase 2: Task Breakdown

**NOT INCLUDED** in `/speckit.plan` command output.

Run `/speckit.tasks` command để generate [tasks.md](tasks.md) với:

- Detailed implementation tasks organized by user story
- Phasing strategy (MVP vs future enhancements)
- Dependency tracking
- Estimated complexity

---

## Summary & Next Steps

### What's Been Delivered

✅ **Planning Documents**:

- [plan.md](plan.md) - This file
- [research.md](research.md) - Technology research & decisions
- [data-model.md](data-model.md) - Database design với Prisma schema
- [contracts/api-contracts.md](contracts/api-contracts.md) - API specifications
- [quickstart.md](quickstart.md) - Developer onboarding guide

✅ **Project Setup Ready**:

- Tech stack decided và researched
- Database schema designed
- API contracts defined
- Agent context updated (GitHub Copilot)

✅ **Constitution Compliance**: All 5 principles validated ✅

### Ready to Start Implementation

**Prerequisites Complete**:

- [x] Feature specification ([spec.md](spec.md))
- [x] Technical plan (this file)
- [x] Research decisions ([research.md](research.md))
- [x] Data model design ([data-model.md](data-model.md))
- [x] API contracts ([contracts/](contracts/))
- [x] Developer quickstart ([quickstart.md](quickstart.md))
- [ ] Task breakdown - Run `/speckit.tasks` để generate

### Next Actions

1. **Generate Tasks**: Run `/speckit.tasks` command
2. **Setup Project**: Follow [quickstart.md](quickstart.md) instructions
3. **Initialize Database**: Run Prisma migrations
4. **Start Coding**: Begin with P1 user story (Kanban Board)

### Key Technical Highlights

- **Full-stack trong single codebase**: Next.js 14+ App Router
- **Type-safe end-to-end**: TypeScript + Prisma + Zod validation
- **Realtime by default**: Socket.IO integrated từ đầu
- **Test-driven capable**: Vitest + Playwright setup sẵn
- **Desktop-optimized**: No mobile responsive overhead

---

**Feature Branch**: `001-team-kanban-app`  
**Plan Version**: 1.0  
**Last Updated**: 2025-12-31  
**Status**: ✅ Ready for Implementation
