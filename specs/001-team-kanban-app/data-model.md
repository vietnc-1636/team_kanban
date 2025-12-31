# Data Model: Ứng dụng Team Kanban

**Feature**: [plan.md](plan.md) | **Created**: 2025-12-31  
**Phase**: 1 - Design & Contracts

## Overview

Data model cho Team Kanban application với focus vào:

- User authentication và authorization
- Team membership với roles (Owner/Admin/Member)
- Task management với status tracking
- Audit trail cho task status changes
- Realtime sync support

## Entities

### User

Đại diện người dùng trong hệ thống.

**Attributes**:

- `id` (String, PK): Unique identifier (CUID)
- `email` (String, Unique): Email address cho authentication
- `passwordHash` (String): Bcrypt-hashed password
- `displayName` (String, Optional): Tên hiển thị
- `createdAt` (DateTime): Timestamp tạo account

**Relationships**:

- Has many `TeamMember` (as member)
- Has many `Task` (as creator) - one-to-many
- Has many `Task` (as assignee) - one-to-many, optional
- Has many `TaskStatusHistory` (as changedBy)

**Business Rules**:

- Email MUST be unique và valid format
- Password MUST be at least 8 characters
- Password stored as bcrypt hash (NEVER plain text)
- DisplayName defaults to email username nếu không cung cấp

**Indexes**:

- Primary: `id`
- Unique: `email`

---

### Team

Đại diện nhóm làm việc.

**Attributes**:

- `id` (String, PK): Unique identifier (CUID)
- `name` (String): Tên team
- `ownerId` (String, FK): User ID của owner
- `createdAt` (DateTime): Timestamp tạo team

**Relationships**:

- Belongs to one `User` (as owner) - implicit via ownerId
- Has many `TeamMember` (members)
- Has many `Task` (tasks)

**Business Rules**:

- Name MUST NOT be empty
- Owner MUST be a valid User
- Owner AUTOMATICALLY added as TeamMember với role OWNER
- Deleting team CASCADE deletes all TeamMembers và Tasks

**Indexes**:

- Primary: `id`
- Index: `ownerId`

---

### TeamMember

Junction table cho User-Team relationship với role information.

**Attributes**:

- `userId` (String, FK): User ID
- `teamId` (String, FK): Team ID
- `role` (TeamRole Enum): Role của member (OWNER/ADMIN/MEMBER)
- `joinedAt` (DateTime): Timestamp khi user join team

**Composite Primary Key**: `(userId, teamId)`

**Relationships**:

- Belongs to one `User`
- Belongs to one `Team`

**Business Rules**:

- A User CAN be member của nhiều Teams
- A Team CAN have nhiều Members
- Each (User, Team) pair MUST be unique
- Role defaults to MEMBER khi add member
- OWNER role CANNOT be deleted (must transfer ownership first)
- Deleting User hoặc Team CASCADE deletes TeamMember

**Indexes**:

- Composite PK: `(userId, teamId)`
- Index: `userId` (for user's teams query)
- Index: `teamId` (for team's members query)

**TeamRole Enum Values**:

- `OWNER`: Tạo team, full permissions, CANNOT be removed
- `ADMIN`: Promoted by owner, can add/remove members (except owner)
- `MEMBER`: Regular member, can CRUD tasks

---

### Task

Đại diện công việc cần làm.

**Attributes**:

- `id` (String, PK): Unique identifier (CUID)
- `title` (String): Tiêu đề task
- `description` (String, Optional, Text): Mô tả chi tiết
- `status` (TaskStatus Enum): Trạng thái hiện tại
- `teamId` (String, FK): Team ID mà task thuộc về
- `creatorId` (String, FK): User ID người tạo
- `assigneeId` (String, FK, Optional): User ID người được assign
- `createdAt` (DateTime): Timestamp tạo task
- `updatedAt` (DateTime): Timestamp update cuối cùng (auto-updated)

**Relationships**:

- Belongs to one `Team`
- Belongs to one `User` (as creator)
- Belongs to one `User` (as assignee, optional)
- Has many `TaskStatusHistory` (audit trail)

**Business Rules**:

- Title MUST NOT be empty
- Title max length: 255 characters
- Description stored as TEXT (unlimited length)
- Status defaults to BACKLOG khi tạo mới
- Assignee MUST be member của Team nếu specified
- UpdatedAt AUTOMATICALLY updated on any change
- Deleting Team CASCADE deletes all Tasks
- Deleting Task CASCADE deletes all TaskStatusHistory

**Indexes**:

- Primary: `id`
- Composite: `(teamId, status)` - optimize query tasks by team and filter by status
- Index: `creatorId`
- Index: `assigneeId`

**TaskStatus Enum Values** (ordered workflow):

1. `BACKLOG`: Chưa bắt đầu, chờ lên kế hoạch
2. `TODO`: Đã được lên kế hoạch, sẵn sàng bắt đầu
3. `IN_PROGRESS`: Đang thực hiện
4. `REVIEW`: Đang review/testing
5. `DONE`: Hoàn thành

---

### TaskStatusHistory

Audit trail cho task status changes.

**Attributes**:

- `id` (String, PK): Unique identifier (CUID)
- `taskId` (String, FK): Task ID
- `oldStatus` (TaskStatus Enum): Trạng thái trước khi thay đổi
- `newStatus` (TaskStatus Enum): Trạng thái sau khi thay đổi
- `changedById` (String, FK): User ID người thực hiện thay đổi
- `changedAt` (DateTime): Timestamp thay đổi

**Relationships**:

- Belongs to one `Task`
- Belongs to one `User` (as changedBy)

**Business Rules**:

- AUTOMATICALLY created khi task status changes
- IMMUTABLE (never updated hoặc deleted manually)
- Deleting Task CASCADE deletes all history entries
- History preserved cho audit purposes

**Indexes**:

- Primary: `id`
- Composite: `(taskId, changedAt)` - optimize query history của task, sorted by time

---

## Entity Relationship Diagram

```
┌─────────────────────┐
│       User          │
│ ─────────────────── │
│ id (PK)             │◄───┐
│ email (UNIQUE)      │    │
│ passwordHash        │    │
│ displayName         │    │
│ createdAt           │    │
└──────┬──────────────┘    │
       │                   │
       │ creates           │ owns
       │                   │
       ▼                   │
┌─────────────────────┐    │
│       Task          │    │
│ ─────────────────── │    │
│ id (PK)             │    │
│ title               │    │
│ description         │    │
│ status (ENUM)       │    │
│ teamId (FK)         │────┼───► ┌─────────────────────┐
│ creatorId (FK)      │    │     │       Team          │
│ assigneeId (FK)     │◄───┘     │ ─────────────────── │
│ createdAt           │          │ id (PK)             │
│ updatedAt           │          │ name                │
└──────┬──────────────┘          │ ownerId (FK)        │
       │                         │ createdAt           │
       │ has history             └──────┬──────────────┘
       │                                │
       ▼                                │ has members
┌─────────────────────┐                 │
│ TaskStatusHistory   │                 ▼
│ ─────────────────── │          ┌─────────────────────┐
│ id (PK)             │          │    TeamMember       │
│ taskId (FK)         │          │ ─────────────────── │
│ oldStatus (ENUM)    │          │ userId (FK) ───┐    │
│ newStatus (ENUM)    │          │ teamId (FK) ───┤ PK │
│ changedById (FK)    │          │ role (ENUM)    │    │
│ changedAt           │          │ joinedAt       │    │
└─────────────────────┘          └────────────────┘
```

## Enums

### TeamRole

```typescript
enum TeamRole {
  OWNER   // Team creator, full permissions
  ADMIN   // Can add/remove members, manage team settings
  MEMBER  // Regular member, can CRUD tasks
}
```

**Permission Matrix**:

| Action             | OWNER | ADMIN             | MEMBER |
| ------------------ | ----- | ----------------- | ------ |
| View tasks         | ✅    | ✅                | ✅     |
| Create task        | ✅    | ✅                | ✅     |
| Edit task          | ✅    | ✅                | ✅     |
| Delete task        | ✅    | ✅                | ✅     |
| Move task          | ✅    | ✅                | ✅     |
| Add member         | ✅    | ✅                | ❌     |
| Remove member      | ✅    | ✅ (except owner) | ❌     |
| Promote to admin   | ✅    | ❌                | ❌     |
| Delete team        | ✅    | ❌                | ❌     |
| Transfer ownership | ✅    | ❌                | ❌     |

### TaskStatus

```typescript
enum TaskStatus {
  BACKLOG      // Initial state
  TODO         // Ready to start
  IN_PROGRESS  // Being worked on
  REVIEW       // Under review/testing
  DONE         // Completed
}
```

**Allowed Transitions**:

- `BACKLOG` → `TODO`, `IN_PROGRESS`, `DONE` (skip allowed)
- `TODO` → `IN_PROGRESS`, `BACKLOG` (move back allowed)
- `IN_PROGRESS` → `REVIEW`, `TODO`, `BACKLOG`
- `REVIEW` → `DONE`, `IN_PROGRESS` (if changes requested)
- `DONE` → `BACKLOG` (reopen if needed)

**Note**: Constitution requires "không được skip hoặc lùi nếu không có lý do". Implementation sẽ allow all transitions nhưng log trong TaskStatusHistory để audit.

## Prisma Schema

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  email         String   @unique
  passwordHash  String   @map("password_hash")
  displayName   String?  @map("display_name")
  createdAt     DateTime @default(now()) @map("created_at")

  teamMembers   TeamMember[]
  createdTasks  Task[]               @relation("TaskCreator")
  assignedTasks Task[]               @relation("TaskAssignee")
  statusChanges TaskStatusHistory[]  @relation("StatusChanger")

  @@map("users")
}

model Team {
  id        String   @id @default(cuid())
  name      String
  ownerId   String   @map("owner_id")
  createdAt DateTime @default(now()) @map("created_at")

  members   TeamMember[]
  tasks     Task[]

  @@index([ownerId])
  @@map("teams")
}

model TeamMember {
  userId   String   @map("user_id")
  teamId   String   @map("team_id")
  role     TeamRole @default(MEMBER)
  joinedAt DateTime @default(now()) @map("joined_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  team Team @relation(fields: [teamId], references: [id], onDelete: Cascade)

  @@id([userId, teamId])
  @@index([userId])
  @@index([teamId])
  @@map("team_members")
}

enum TeamRole {
  OWNER
  ADMIN
  MEMBER
}

model Task {
  id          String     @id @default(cuid())
  title       String     @db.VarChar(255)
  description String?    @db.Text
  status      TaskStatus @default(BACKLOG)
  teamId      String     @map("team_id")
  creatorId   String     @map("creator_id")
  assigneeId  String?    @map("assignee_id")
  createdAt   DateTime   @default(now()) @map("created_at")
  updatedAt   DateTime   @updatedAt @map("updated_at")

  team          Team                  @relation(fields: [teamId], references: [id], onDelete: Cascade)
  creator       User                  @relation("TaskCreator", fields: [creatorId], references: [id])
  assignee      User?                 @relation("TaskAssignee", fields: [assigneeId], references: [id])
  statusHistory TaskStatusHistory[]

  @@index([teamId, status])
  @@index([creatorId])
  @@index([assigneeId])
  @@map("tasks")
}

enum TaskStatus {
  BACKLOG
  TODO
  IN_PROGRESS
  REVIEW
  DONE
}

model TaskStatusHistory {
  id          String     @id @default(cuid())
  taskId      String     @map("task_id")
  oldStatus   TaskStatus @map("old_status")
  newStatus   TaskStatus @map("new_status")
  changedById String     @map("changed_by_id")
  changedAt   DateTime   @default(now()) @map("changed_at")

  task      Task @relation(fields: [taskId], references: [id], onDelete: Cascade)
  changedBy User @relation("StatusChanger", fields: [changedById], references: [id])

  @@index([taskId, changedAt])
  @@index([changedById])
  @@map("task_status_history")
}
```

## Migration Strategy

### Initial Migration

```sql
-- Create users table
CREATE TABLE users (
  id VARCHAR(191) PRIMARY KEY,
  email VARCHAR(191) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(191),
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create teams table
CREATE TABLE teams (
  id VARCHAR(191) PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  owner_id VARCHAR(191) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX idx_owner_id (owner_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create team_members table
CREATE TABLE team_members (
  user_id VARCHAR(191) NOT NULL,
  team_id VARCHAR(191) NOT NULL,
  role ENUM('OWNER', 'ADMIN', 'MEMBER') NOT NULL DEFAULT 'MEMBER',
  joined_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id, team_id),
  INDEX idx_user_id (user_id),
  INDEX idx_team_id (team_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create tasks table
CREATE TABLE tasks (
  id VARCHAR(191) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('BACKLOG', 'TODO', 'IN_PROGRESS', 'REVIEW', 'DONE') NOT NULL DEFAULT 'BACKLOG',
  team_id VARCHAR(191) NOT NULL,
  creator_id VARCHAR(191) NOT NULL,
  assignee_id VARCHAR(191),
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_team_status (team_id, status),
  INDEX idx_creator_id (creator_id),
  INDEX idx_assignee_id (assignee_id),
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (creator_id) REFERENCES users(id),
  FOREIGN KEY (assignee_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create task_status_history table
CREATE TABLE task_status_history (
  id VARCHAR(191) PRIMARY KEY,
  task_id VARCHAR(191) NOT NULL,
  old_status ENUM('BACKLOG', 'TODO', 'IN_PROGRESS', 'REVIEW', 'DONE') NOT NULL,
  new_status ENUM('BACKLOG', 'TODO', 'IN_PROGRESS', 'REVIEW', 'DONE') NOT NULL,
  changed_by_id VARCHAR(191) NOT NULL,
  changed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX idx_task_changed (task_id, changed_at),
  INDEX idx_changed_by (changed_by_id),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (changed_by_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Seed Data (Development)

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  // Create test users
  const user1 = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      passwordHash: await hash('password123', 10),
      displayName: 'Alice',
    },
  })

  const user2 = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      passwordHash: await hash('password123', 10),
      displayName: 'Bob',
    },
  })

  // Create test team
  const team = await prisma.team.create({
    data: {
      name: 'Engineering Team',
      ownerId: user1.id,
      members: {
        create: [
          { userId: user1.id, role: 'OWNER' },
          { userId: user2.id, role: 'MEMBER' },
        ],
      },
    },
  })

  // Create test tasks
  await prisma.task.createMany({
    data: [
      {
        title: 'Setup project',
        description: 'Initialize Next.js project',
        status: 'DONE',
        teamId: team.id,
        creatorId: user1.id,
        assigneeId: user1.id,
      },
      {
        title: 'Implement authentication',
        status: 'IN_PROGRESS',
        teamId: team.id,
        creatorId: user1.id,
        assigneeId: user2.id,
      },
      {
        title: 'Design kanban board',
        status: 'TODO',
        teamId: team.id,
        creatorId: user2.id,
      },
    ],
  })

  console.log('Seed data created successfully')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

## Queries & Operations

### Common Queries

```typescript
// Get user with their teams
const userWithTeams = await prisma.user.findUnique({
  where: { email: 'alice@example.com' },
  include: {
    teamMembers: {
      include: {
        team: true,
      },
    },
  },
})

// Get team with members and tasks
const teamDetail = await prisma.team.findUnique({
  where: { id: teamId },
  include: {
    members: {
      include: {
        user: {
          select: { id: true, email: true, displayName: true },
        },
      },
    },
    tasks: {
      include: {
        creator: true,
        assignee: true,
      },
      orderBy: { createdAt: 'desc' },
    },
  },
})

// Get tasks by team grouped by status
const tasksByStatus = await prisma.task.groupBy({
  by: ['status'],
  where: { teamId },
  _count: { id: true },
})

// Get task history
const taskHistory = await prisma.taskStatusHistory.findMany({
  where: { taskId },
  include: {
    changedBy: {
      select: { displayName: true, email: true },
    },
  },
  orderBy: { changedAt: 'desc' },
})

// Update task status with history
await prisma.$transaction(async (tx) => {
  const task = await tx.task.findUnique({ where: { id: taskId } })

  // Create history entry
  await tx.taskStatusHistory.create({
    data: {
      taskId,
      oldStatus: task.status,
      newStatus: newStatus,
      changedById: userId,
    },
  })

  // Update task
  await tx.task.update({
    where: { id: taskId },
    data: { status: newStatus },
  })
})
```

## Performance Considerations

1. **Indexes**: Composite index `(teamId, status)` optimizes kanban board queries
2. **Cascading Deletes**: Configured cho data integrity, nhưng có thể slow cho large teams
3. **Pagination**: Implement pagination cho tasks list nếu > 50 tasks
4. **Connection Pooling**: Prisma tự động handle, nhưng monitor trong production
5. **Query Optimization**: Use `select` to fetch only needed fields, avoid N+1 queries với `include`

## Data Consistency

1. **Transactions**: Use `prisma.$transaction` cho multi-step operations (task update + history)
2. **Unique Constraints**: Email uniqueness enforced at DB level
3. **Foreign Keys**: Ensure referential integrity
4. **Audit Trail**: TaskStatusHistory immutable, never delete
5. **Soft Deletes**: NOT implemented (hard deletes with CASCADE) - simplify MVP

## Next Steps

- Generate API contracts (`contracts/`) based on these entities
- Define validation schemas (Zod hoặc Yup)
- Create TypeScript types exported from Prisma Client
