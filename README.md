# Team Kanban

Ứng dụng quản lý công việc nhóm với Kanban board realtime, hỗ trợ tạo team, phân quyền thành viên, và đồng bộ task theo thời gian thực.

## 🚀 Features

- ✅ **Authentication**: Đăng ký, đăng nhập, quên mật khẩu với NextAuth.js
- ✅ **Team Management**: Tạo team, thêm/xóa thành viên, phân quyền (Owner/Admin/Member)
- ✅ **Kanban Board**: Drag & drop tasks giữa các cột (Backlog, Todo, In Progress, Review, Done)
- ✅ **Realtime Sync**: WebSocket với Socket.IO để đồng bộ tasks realtime
- ✅ **Task Management**: Tạo, sửa, xóa, gán task cho thành viên
- ✅ **Responsive UI**: Giao diện responsive với TailwindCSS

## 🛠️ Tech Stack

- **Framework**: Next.js 14.2+ with TypeScript, App Router
- **Database**: SQLite (development) / MySQL (production) via Prisma ORM 6.19+
- **Realtime**: Socket.IO 4.8+ với custom Node.js server
- **Authentication**: NextAuth.js v5 (beta) with JWT strategy
- **UI**: React 18+, TailwindCSS v3, Headless UI, Heroicons
- **Drag & Drop**: @dnd-kit (core, sortable, utilities)
- **State Management**: Zustand (for toasts/notifications)
- **Testing**: Vitest (unit), React Testing Library, Playwright (E2E)

## 📋 Prerequisites

- Node.js 18+ (recommended: v20+)
- npm 9+ hoặc yarn 1.22+
- SQLite (tự động có sẵn trên hầu hết OS)
- (Optional) MySQL 8.0+ cho production

## 🔧 Setup Instructions

### 1. Clone Repository

```bash
git clone <repository-url>
cd team_kanban
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Copy file `.env.example` thành `.env`:

```bash
cp .env.example .env
```

**Cấu hình mặc định (SQLite - Development)**:

```env
# Database - SQLite (không cần setup gì thêm)
DATABASE_URL="file:./dev.db"

# NextAuth - Đổi secret key cho production
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="development-secret-key-change-in-production-min-32-chars"

# Email (Optional - chưa implement email service)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="noreply@teamkanban.com"

# JWT Secret cho password reset tokens
JWT_SECRET="your-jwt-secret-min-32-characters-long"
```

**Cấu hình MySQL (Production)**:

Nếu muốn dùng MySQL thay vì SQLite, đổi `DATABASE_URL`:

```env
DATABASE_URL="mysql://username:password@localhost:3306/team_kanban"
```

Và update `datasource` trong `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "mysql"  // thay vì "sqlite"
  url      = env("DATABASE_URL")
}
```

### 4. Database Setup

```bash
# Generate Prisma Client
npm run prisma:generate

# Tạo database và chạy migrations
npm run prisma:migrate

# (Optional) Seed test data với 2 users và 1 team
npm run prisma:seed
```

**Test Accounts sau khi seed**:

| Email             | Password    | Role   | Display Name |
| ----------------- | ----------- | ------ | ------------ |
| alice@example.com | password123 | Owner  | Alice        |
| bob@example.com   | password123 | Member | Bob          |

Team: "Engineering Team" với 5 sample tasks

### 5. Run Development Server

```bash
npm run dev
```

Server sẽ chạy tại:

- **Web**: [http://localhost:3000](http://localhost:3000)
- **Socket.IO**: Tự động kết nối qua custom server

**Lần đầu truy cập**:

1. Đăng ký tài khoản mới tại `/register`
2. Hoặc dùng test account: `alice@example.com` / `password123`
3. Tạo team mới hoặc xem "Engineering Team" (nếu đã seed)

## 📁 Project Structure

```
team_kanban/
├── prisma/
│   ├── schema.prisma       # Database schema (User, Team, Task, etc.)
│   ├── migrations/         # Database migrations
│   └── seed.ts             # Seed test data
├── server.ts               # Custom Node.js server với Socket.IO
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── (auth)/         # Auth pages (login, register, forgot-password)
│   │   ├── team/[teamId]/  # Team pages (board, settings)
│   │   ├── api/            # API routes
│   │   │   ├── auth/       # Auth endpoints (register, forgot-password, reset)
│   │   │   ├── teams/      # Team CRUD + member management
│   │   │   ├── tasks/      # Task CRUD
│   │   │   └── socket/     # Socket.IO upgrade endpoint
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Home page (team list)
│   ├── components/
│   │   ├── auth/           # Auth forms (LoginForm, RegisterForm, etc.)
│   │   ├── kanban/         # Kanban board components (KanbanBoard, TaskCard)
│   │   ├── team/           # Team components (TeamCard, TeamMemberList)
│   │   ├── layout/         # Layout components (AppHeader)
│   │   └── ui/             # Reusable UI (Button, Input, Modal, etc.)
│   ├── hooks/              # Custom React hooks (useSocket, useTaskSocket)
│   ├── lib/
│   │   ├── auth.ts         # NextAuth configuration
│   │   ├── auth/utils.ts   # Auth helper functions
│   │   ├── prisma.ts       # Prisma client instance
│   │   ├── services/       # Business logic (task.ts, team.ts)
│   │   └── websocket/      # Socket.IO setup
│   ├── middleware.ts       # NextAuth middleware (protect routes)
│   └── types/              # TypeScript type definitions
├── tests/
│   ├── unit/               # Unit tests (Vitest)
│   ├── integration/        # Integration tests
│   └── e2e/                # E2E tests (Playwright)
└── specs/                  # Design documents
    └── 001-team-kanban-app/
        ├── spec.md         # Feature specification
        ├── plan.md         # Technical plan
        ├── tasks.md        # Task breakdown (6 phases)
        └── data-model.md   # Database design
```

## 🎯 Available Scripts

### Development

```bash
npm run dev          # Start dev server (Next.js + Socket.IO)
npm run build        # Build production bundle
npm start            # Start production server
npm run lint         # Run ESLint
```

### Database

```bash
npm run prisma:generate   # Generate Prisma Client (sau khi đổi schema)
npm run prisma:migrate    # Create và run migrations
npm run prisma:seed       # Seed test data
npx prisma studio         # Open Prisma Studio (GUI để xem/edit DB)
```

### Testing

```bash
npm test             # Run unit tests (Vitest)
npm run test:e2e     # Run E2E tests (Playwright)
```

## 🗄️ Database Access

### Option 1: Prisma Studio (Recommended)

```bash
npx prisma studio
```

Mở [http://localhost:5555](http://localhost:5555) để xem và edit database với GUI.

### Option 2: SQLite CLI

```bash
sqlite3 prisma/dev.db

# Xem tables
.tables

# Xem users
SELECT * FROM users;

# Xem teams
SELECT * FROM teams;

# Xem tasks
SELECT * FROM tasks;

# Exit
.quit
```

### Option 3: VS Code Extension

Install extension: **SQLite Viewer** hoặc **SQLite**

Mở file `prisma/dev.db` trong VS Code.

## 🔐 Authentication Flow

1. **Register**: POST `/api/auth/register` - Tạo user mới với bcrypt password hash
2. **Login**: POST `/api/auth/[...nextauth]` - NextAuth.js Credentials provider
3. **Forgot Password**:
   - POST `/api/auth/forgot-password` - Generate JWT reset token (log URL to console)
   - GET `/reset-password/[token]` - Verify token và show reset form
   - POST `/api/auth/reset-password` - Update password
4. **Logout**: Client-side signOut() hoặc POST `/api/auth/signout`

**Protected Routes**: Middleware redirect unauthenticated users to `/login`

## 🏗️ Implementation Progress

### ✅ Phase 1: Setup (COMPLETED)

- Next.js project với TypeScript, ESLint, Prettier
- TailwindCSS, Headless UI, Heroicons
- Prisma ORM với SQLite
- Testing setup (Vitest, Playwright)
- Git hooks

### ✅ Phase 2: Foundational Infrastructure (COMPLETED)

- Database models (User, Team, TeamMember, Task, TaskStatusHistory)
- Prisma migrations và seed data
- Shared UI components (Button, Input, Modal, Form components)
- Base layout

### ✅ Phase 3: Kanban Board MVP (COMPLETED)

- Task service với CRUD operations
- Task API endpoints (GET, POST, PATCH, DELETE)
- Socket.IO integration với custom server
- KanbanBoard component với drag-and-drop (@dnd-kit)
- Realtime task sync giữa clients
- TaskCard, KanbanColumn components

### ✅ Phase 4: Authentication (COMPLETED)

- Auth pages (login, register, forgot-password, reset-password)
- Auth layout
- Register flow với validation
- Login flow với NextAuth.js
- Forgot password flow với JWT tokens
- Protected routes middleware

### ✅ Phase 5: Team Management (COMPLETED)

- Team service với permissions (Owner/Admin/Member)
- Team API endpoints (CRUD, add/remove members)
- CreateTeamModal component
- TeamMemberList, AddMemberModal
- Team settings page với access control
- Team layout với navigation tabs (Board | Settings)

### ✅ Phase 6: Home Page & Navigation (COMPLETED)

- Home page với team list
- TeamCard component (member count, task count, role badge)
- EmptyState component
- AppHeader với navigation và logout
- User menu dropdown

### ⏳ Phase 7: Polish & Deployment (OPTIONAL)

- Performance optimization
- Error handling improvements
- E2E tests
- Production deployment

## 🧪 Testing

### Run Unit Tests

```bash
npm test

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage
```

### Run E2E Tests

```bash
npm run test:e2e

# UI mode
npx playwright test --ui

# Debug mode
npx playwright test --debug
```

## 🚀 Production Build

```bash
# Build
npm run build

# Start production server
npm start
```

**Environment checklist**:

- [ ] Update `NEXTAUTH_SECRET` với random string (min 32 chars)
- [ ] Update `JWT_SECRET` với random string (min 32 chars)
- [ ] Đổi `NEXTAUTH_URL` thành production URL
- [ ] (Optional) Setup MySQL thay vì SQLite
- [ ] (Optional) Setup SMTP cho forgot password emails
- [ ] (Optional) Setup Redis cho caching

## 🐛 Troubleshooting

### Database Errors

```bash
# Reset database
rm -rf prisma/dev.db prisma/migrations
npm run prisma:migrate
npm run prisma:seed
```

### Socket.IO Connection Failed

- Check server đang chạy tại `http://localhost:3000`
- Check browser console cho WebSocket errors
- Restart dev server

### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or change port in server.ts
const PORT = process.env.PORT || 3001
```

### Type Errors After Schema Changes

```bash
npm run prisma:generate
# Restart TypeScript server trong VS Code: Cmd/Ctrl + Shift + P -> "Restart TS Server"
```

## 📝 License

Private project - All rights reserved

## 👥 Contributors

- Development Team
- Built with SpecKit methodology
