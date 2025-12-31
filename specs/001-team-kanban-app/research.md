# Research: Ứng dụng Team Kanban

**Feature**: [plan.md](plan.md) | **Created**: 2025-12-31  
**Phase**: 0 - Research & Decision Making

## Research Areas

Các vấn đề cần nghiên cứu và ra quyết định kỹ thuật trước khi thiết kế chi tiết.

## 1. Realtime Synchronization Strategy

### Question

Làm thế nào để implement realtime sync cho task updates với WebSocket? Chọn Socket.IO hay native WebSocket API?

### Research

**Socket.IO vs Native WebSocket**:

- **Socket.IO**:
  - ✅ Auto-reconnection với exponential backoff
  - ✅ Room/namespace support (dễ dàng group clients theo team)
  - ✅ Fallback to long-polling nếu WebSocket không available
  - ✅ Built-in event acknowledgment
  - ❌ Larger bundle size (~50KB)
  - ✅ Better developer experience với typed events

- **Native WebSocket API**:
  - ✅ Nhẹ hơn (no extra library)
  - ❌ Phải tự implement reconnection logic
  - ❌ Phải tự implement room/broadcasting
  - ❌ Chỉ WebSocket, không có fallback

### Decision

**Chọn Socket.IO** vì:

1. Auto-reconnection phù hợp với FR-021 (tự động reconnect khi mất kết nối)
2. Room support giúp dễ dàng broadcast changes chỉ cho members của team cụ thể
3. Event acknowledgment giúp implement last-write-wins conflict resolution
4. Trade-off bundle size (50KB) là chấp nhận được cho desktop app với performance target < 3s load time
5. Đã có Next.js integration tốt qua custom server hoặc API route với socket.io adapter

### Implementation Approach

```typescript
// Server (API Route hoặc custom server)
import { Server } from 'socket.io'

io.on('connection', (socket) => {
  socket.on('join-team', (teamId) => {
    socket.join(`team:${teamId}`)
  })

  socket.on('task-update', (data) => {
    // Validate user permission
    // Update database
    // Broadcast to team room
    io.to(`team:${data.teamId}`).emit('task-updated', data)
  })
})

// Client (React component)
import { io } from 'socket.io-client'

useEffect(() => {
  const socket = io()
  socket.emit('join-team', teamId)
  socket.on('task-updated', handleTaskUpdate)
  return () => socket.disconnect()
}, [teamId])
```

---

## 2. Drag-and-Drop Library Selection

### Question

Thư viện nào cho drag-and-drop để đạt được ≥30fps performance với 50+ tasks?

### Research

**Options**:

1. **react-beautiful-dnd** (Atlassian):
   - ✅ Smooth animations, accessibility support
   - ✅ Mature (used in Trello-like apps)
   - ❌ Không còn actively maintained (archived 2024)
   - ❌ Not optimized for React 18 concurrent features
   - Performance: Good cho < 100 items

2. **@dnd-kit** (modern alternative):
   - ✅ Actively maintained
   - ✅ Built cho React 18+ (concurrent mode support)
   - ✅ Modular architecture (tree-shakeable)
   - ✅ Better performance với virtualization support
   - ✅ Accessibility built-in
   - ✅ TypeScript-first
   - Performance: Excellent cho large lists

3. **react-dnd** (older, low-level):
   - ❌ Steeper learning curve
   - ❌ More boilerplate code
   - ❌ Less optimized cho modern React

### Decision

**Chọn @dnd-kit** vì:

1. Actively maintained và React 18 compatible
2. Performance benchmarks show 60fps với 100+ items
3. Modular (chỉ import những gì cần) → smaller bundle
4. Built-in collision detection algorithms
5. Accessibility support (keyboard navigation) → align với constitution principle I (keyboard shortcuts)
6. TypeScript-first design

### Implementation Approach

```typescript
import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

function KanbanBoard() {
  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event) => {
    const { active, over } = event;
    // Update local state optimistically
    // Send update to server via API + broadcast via Socket.IO
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      {columns.map((column) => (
        <SortableContext
          items={column.tasks}
          strategy={verticalListSortingStrategy}
        >
          {column.tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>
      ))}
    </DndContext>
  );
}
```

---

## 3. Database Schema & ORM Strategy

### Question

Prisma có phải là lựa chọn tốt nhất cho MySQL với Next.js? Schema design cho audit trail?

### Research

**Prisma vs Alternatives**:

- **Prisma**:
  - ✅ Type-safe queries (auto-generated TypeScript types)
  - ✅ Migration system built-in
  - ✅ Next.js integration excellent
  - ✅ Connection pooling (important cho API routes)
  - ✅ Prisma Client caching
  - ❌ Slightly larger bundle, but acceptable for server-side

- **TypeORM**:
  - ❌ Less ergonomic API
  - ❌ Decorators không work well với Next.js App Router

- **Drizzle ORM**:
  - ✅ Lighter weight
  - ❌ Younger ecosystem, fewer resources

**Audit Trail Strategy**:

- Option 1: Separate `TaskStatusHistory` table (chosen in spec)
- Option 2: JSON column with change log
- Option 3: Temporal tables (MySQL 8.0+)

### Decision

**Prisma with separate TaskStatusHistory table** vì:

1. Type-safety critical cho complex queries (joins giữa User, Team, Task)
2. Migration system giúp team collaboration
3. Prisma Client generated types integrate với tRPC hoặc NextAuth nếu cần sau này
4. Separate history table dễ query hơn JSON column và portable hơn temporal tables

### Schema Design

```prisma
// prisma/schema.prisma
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  passwordHash  String
  displayName   String?
  createdAt     DateTime @default(now())

  teamMembers   TeamMember[]
  createdTasks  Task[]       @relation("TaskCreator")
  assignedTasks Task[]       @relation("TaskAssignee")
  statusChanges TaskStatusHistory[]
}

model Team {
  id        String   @id @default(cuid())
  name      String
  createdAt DateTime @default(now())
  ownerId   String

  members   TeamMember[]
  tasks     Task[]
}

model TeamMember {
  userId   String
  teamId   String
  role     TeamRole @default(MEMBER)
  joinedAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  team Team @relation(fields: [teamId], references: [id], onDelete: Cascade)

  @@id([userId, teamId])
}

enum TeamRole {
  OWNER
  ADMIN
  MEMBER
}

model Task {
  id          String     @id @default(cuid())
  title       String
  description String?    @db.Text
  status      TaskStatus @default(BACKLOG)
  teamId      String
  creatorId   String
  assigneeId  String?
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  team         Team                @relation(fields: [teamId], references: [id], onDelete: Cascade)
  creator      User                @relation("TaskCreator", fields: [creatorId], references: [id])
  assignee     User?               @relation("TaskAssignee", fields: [assigneeId], references: [id])
  statusHistory TaskStatusHistory[]

  @@index([teamId, status])
}

enum TaskStatus {
  BACKLOG
  TODO
  IN_PROGRESS
  REVIEW
  DONE
}

model TaskStatusHistory {
  id           String     @id @default(cuid())
  taskId       String
  oldStatus    TaskStatus
  newStatus    TaskStatus
  changedById  String
  changedAt    DateTime   @default(now())

  task      Task @relation(fields: [taskId], references: [id], onDelete: Cascade)
  changedBy User @relation(fields: [changedById], references: [id])

  @@index([taskId, changedAt])
}
```

---

## 4. Authentication Strategy with NextAuth.js

### Question

Session-based hay JWT strategy? Credentials provider có đủ hay cần OAuth providers?

### Research

**NextAuth.js Strategies**:

- **JWT Strategy**:
  - ✅ Stateless (no session storage needed)
  - ✅ Works tốt với serverless deployment
  - ❌ Token size có thể lớn nếu store nhiều data
  - ❌ Không thể invalidate immediately (phải đợi expire)

- **Database Session Strategy**:
  - ✅ Có thể invalidate session immediately
  - ✅ Track active sessions
  - ❌ Thêm database queries cho mỗi request
  - ❌ Cần session table

**Provider Strategy**:

- Spec chỉ yêu cầu email/password (Credentials provider)
- OAuth (Google, GitHub) có thể add sau (out of scope for MVP)

### Decision

**JWT Strategy với Credentials provider** vì:

1. Simpler setup (không cần session table)
2. Performance tốt hơn (no DB query cho auth check)
3. Spec không yêu cầu immediate session invalidation
4. Redis caching có thể add sau nếu cần track active users
5. Email/password đủ cho MVP (FR-001 đến FR-005)

### Implementation Approach

```typescript
// src/app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { compare } from 'bcrypt'
import { prisma } from '@/lib/db/client'

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (
          !user ||
          !(await compare(credentials.password, user.passwordHash))
        ) {
          return null
        }

        return { id: user.id, email: user.email, name: user.displayName }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
    signUp: '/register',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.id
      return session
    },
  },
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

---

## 5. Performance Optimization Strategy

### Question

Làm thế nào đạt được targets: initial load < 3s, drag ≥30fps, 50+ tasks?

### Research

**Performance Bottlenecks**:

1. **Initial Load Time**:
   - Next.js built-in optimization: code splitting, image optimization
   - Critical CSS inline, defer non-critical
   - Lazy load components (React.lazy, dynamic imports)

2. **Drag-and-Drop Performance**:
   - Virtual scrolling nếu > 50 tasks per column (react-window hoặc @tanstack/react-virtual)
   - Optimize re-renders (React.memo, useMemo cho task cards)
   - RequestAnimationFrame cho smooth animations
   - CSS transforms (thay vì top/left positions)

3. **Realtime Sync**:
   - Debounce rapid updates (group multiple changes trong 100ms)
   - Optimistic UI updates (update local state trước, rollback nếu server reject)
   - Throttle Socket.IO events

### Decision

**Multi-layer optimization approach**:

1. **Build-time**: Next.js automatic optimizations + TailwindCSS purge
2. **Runtime**:
   - Virtual scrolling CHỈ KHI column has > 20 tasks (lazy load based on actual need)
   - React.memo cho TaskCard component
   - Optimistic updates cho drag-and-drop
3. **Network**:
   - Socket.IO rooms để limit broadcasts
   - Debounce 100ms cho typing/editing
   - Batch multiple task updates into single API call nếu có thể

### Implementation Notes

```typescript
// Virtualization chỉ khi cần
import { useVirtualizer } from "@tanstack/react-virtual";

function TaskColumn({ tasks }) {
  const parentRef = useRef();

  // Only virtualize if > 20 tasks
  const shouldVirtualize = tasks.length > 20;

  const virtualizer = useVirtualizer({
    count: tasks.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    enabled: shouldVirtualize,
  });

  if (!shouldVirtualize) {
    return tasks.map((task) => <TaskCard key={task.id} task={task} />);
  }

  // Virtual scrolling cho large lists
  return virtualizer
    .getVirtualItems()
    .map((virtualItem) => (
      <TaskCard
        key={tasks[virtualItem.index].id}
        task={tasks[virtualItem.index]}
      />
    ));
}
```

---

## 6. Testing Strategy

### Question

Test pyramid: unit/integration/e2e ratio? Mock strategy cho WebSocket và auth?

### Research

**Best Practices cho Next.js Testing**:

- **Unit Tests** (70%): Services, utilities, hooks
- **Integration Tests** (20%): API routes, database operations
- **E2E Tests** (10%): Critical user flows only

**Testing Tools**:

- Vitest: Faster than Jest cho Next.js
- React Testing Library: Component testing
- Playwright: E2E (better Next.js support than Cypress)
- MSW (Mock Service Worker): API mocking

### Decision

**Test Strategy**:

1. **Unit Tests** (Vitest + React Testing Library):
   - Task service logic (create, update, delete, status transitions)
   - WebSocket event handlers
   - Custom hooks (useSocket, useTaskBoard)
   - Utility functions
   - Target: 80% coverage cho src/lib/

2. **Integration Tests** (Vitest + Supertest):
   - API routes (auth, teams, tasks)
   - Database operations với test database
   - Authentication flows
   - Target: 100% coverage cho critical API endpoints

3. **E2E Tests** (Playwright):
   - P1 User Story: Create task → Drag to In Progress → Verify realtime sync
   - P2 User Story: Register → Login → Access protected route
   - P3 User Story: Create team → Add member → Verify permissions
   - Target: Core user journeys only (3-5 scenarios)

**Mocking Strategy**:

- WebSocket: Mock Socket.IO client trong unit tests, real WebSocket trong E2E
- Auth: Mock session trong component tests, real auth trong E2E
- Database: In-memory SQLite cho unit tests, separate MySQL cho integration/E2E

### Implementation

```typescript
// tests/unit/services/task.test.ts
import { describe, it, expect, vi } from 'vitest'
import { updateTaskStatus } from '@/lib/services/task'

describe('updateTaskStatus', () => {
  it('should create status history entry', async () => {
    const mockPrisma = vi.mocked(prisma)
    mockPrisma.task.update.mockResolvedValue(/* ... */)

    await updateTaskStatus(taskId, 'IN_PROGRESS', userId)

    expect(mockPrisma.taskStatusHistory.create).toHaveBeenCalledWith({
      data: {
        taskId,
        oldStatus: 'TODO',
        newStatus: 'IN_PROGRESS',
        changedById: userId,
      },
    })
  })
})
```

---

## Summary

### Decisions Made

| Area          | Decision                                | Rationale                                            |
| ------------- | --------------------------------------- | ---------------------------------------------------- |
| Realtime Sync | Socket.IO                               | Auto-reconnection, rooms, acknowledgment built-in    |
| Drag-and-Drop | @dnd-kit                                | Modern, performant, React 18 compatible              |
| ORM           | Prisma                                  | Type-safe, migrations, excellent Next.js integration |
| Auth Strategy | NextAuth.js JWT + Credentials           | Stateless, simple, meets spec requirements           |
| Performance   | Multi-layer (build + runtime + network) | Achieves < 3s load, ≥30fps drag, 50+ tasks           |
| Testing       | 70/20/10 pyramid (Vitest/Playwright)    | Balanced coverage, fast feedback                     |

### Technology Stack Summary

```
Framework:     Next.js 14+ (TypeScript, App Router)
Database:      MySQL 8.0+ via Prisma ORM
Realtime:      Socket.IO (server + client)
Auth:          NextAuth.js (JWT strategy)
UI:            React 18+, TailwindCSS, @dnd-kit
Testing:       Vitest, React Testing Library, Playwright
Deployment:    Vercel / Docker (TBD)
```

### Next Steps (Phase 1)

1. Generate `data-model.md` với Prisma schema chi tiết
2. Generate API contracts trong `contracts/` (OpenAPI spec)
3. Create `quickstart.md` với setup instructions
4. Update agent context file với tech decisions

### Open Questions (To resolve in Phase 1)

- Email service cho forgot password: Sendgrid? AWS SES? Nodemailer with SMTP?
- Deployment strategy: Vercel (serverless) vs Docker (custom server for Socket.IO)?
- Styling approach: TailwindCSS + Headless UI vs MUI (Material UI)?

These will be addressed during design phase based on YAGNI principle.
