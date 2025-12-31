# Quickstart: Ứng dụng Team Kanban

**Feature**: [plan.md](plan.md) | **Created**: 2025-12-31  
**Phase**: 1 - Design & Contracts

## Prerequisites

- **Node.js**: 18.17 or later
- **MySQL**: 8.0 or later (running locally hoặc remote)
- **npm/yarn/pnpm**: Package manager
- **Git**: Version control
- **VS Code** (recommended): IDE với TypeScript support

## Quick Setup (5 minutes)

### 1. Clone Repository

```bash
git clone <repository-url>
cd team_kanban
git checkout 001-team-kanban-app
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

**Key Dependencies Installed**:

- `next` ^14.0.0
- `react` ^18.0.0
- `typescript` ^5.0.0
- `@prisma/client` và `prisma`
- `next-auth` (Auth.js)
- `socket.io` và `socket.io-client`
- `@dnd-kit/*` (drag and drop)
- `bcrypt` (password hashing)
- `zod` (validation)

### 3. Setup Environment Variables

Tạo file `.env.local`:

```bash
cp .env.example .env.local
```

**Cập nhật `.env.local`**:

```env
# Database
DATABASE_URL="mysql://username:password@localhost:3306/team_kanban"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-here"  # Generate: openssl rand -base64 32

# Email (cho forgot password - optional cho dev)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="noreply@teamkanban.com"

# App
NODE_ENV="development"
```

### 4. Setup Database

**Tạo MySQL database**:

```bash
mysql -u root -p
CREATE DATABASE team_kanban CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

**Run Prisma migrations**:

```bash
npx prisma migrate dev --name init
```

**Seed database với test data** (optional):

```bash
npx prisma db seed
```

**Test users sau khi seed**:

- Email: `alice@example.com`, Password: `password123` (Owner)
- Email: `bob@example.com`, Password: `password123` (Member)

### 5. Start Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Mở browser: http://localhost:3000

## Development Workflow

### Project Structure

```
team_kanban/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── (auth)/         # Login/Register pages
│   │   ├── (dashboard)/    # Protected pages
│   │   ├── api/            # API routes + WebSocket
│   │   └── layout.tsx
│   ├── components/          # React components
│   ├── lib/                # Business logic
│   │   ├── db/            # Prisma client
│   │   ├── auth/          # NextAuth config
│   │   └── services/      # Business services
│   ├── hooks/              # Custom React hooks
│   └── types/              # TypeScript types
├── prisma/
│   ├── schema.prisma       # Database schema
│   ├── migrations/
│   └── seed.ts
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── public/
```

### Key Commands

```bash
# Development
npm run dev                    # Start dev server (http://localhost:3000)
npm run build                  # Build for production
npm run start                  # Start production server
npm run lint                   # Run ESLint
npm run type-check             # TypeScript type checking

# Database
npx prisma studio              # Open Prisma Studio (DB GUI)
npx prisma migrate dev         # Create and apply migration
npx prisma migrate reset       # Reset DB and re-run migrations
npx prisma generate            # Regenerate Prisma Client
npx prisma db seed             # Run seed script

# Testing
npm run test                   # Run all tests
npm run test:unit              # Unit tests only
npm run test:integration       # Integration tests
npm run test:e2e               # E2E tests
npm run test:watch             # Watch mode

# Code Quality
npm run format                 # Format with Prettier
npm run lint:fix               # Fix linting issues
```

### Environment Modes

**Development** (`.env.local`):

- Hot reload enabled
- Detailed error messages
- Source maps
- Prisma logging enabled

**Production** (`.env.production`):

- Optimized build
- Error tracking
- Connection pooling
- Rate limiting enabled

## Core Features Overview

### 1. Authentication Flow

**Register** → **Login** → **Protected Routes**

```typescript
// Example: Check authentication status
import { useSession } from "next-auth/react";

function MyComponent() {
  const { data: session, status } = useSession();

  if (status === "loading") return <div>Loading...</div>;
  if (!session) return <div>Not authenticated</div>;

  return <div>Welcome, {session.user.name}!</div>;
}
```

### 2. Create Team & Add Members

1. Navigate to Home (`/`)
2. Click "Tạo Team Mới"
3. Enter team name → Team created
4. Click "Thêm Thành Viên"
5. Enter member email → Member added

### 3. Kanban Board

1. Click on team card → Navigate to `/team/[teamId]`
2. View 5 columns: Backlog, To Do, In Progress, Review, Done
3. Click "Thêm Task" → Create new task (appears in Backlog)
4. Drag and drop task between columns
5. Click task card → View/edit details

### 4. Realtime Sync

- Open same team in 2 browser windows
- Move task in window 1 → See update in window 2 (< 1 second)
- Edit task title → Other windows show "User đang chỉnh sửa..."

## Common Tasks

### Add New API Endpoint

1. Create route handler: `src/app/api/[endpoint]/route.ts`

```typescript
// src/app/api/teams/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Business logic here
  return NextResponse.json({ data: [] })
}
```

2. Add to API contracts: `specs/001-team-kanban-app/contracts/api-contracts.md`
3. Write tests: `tests/integration/api/teams.test.ts`

### Add New React Component

1. Create component: `src/components/kanban/TaskCard.tsx`

```typescript
import React from "react";
import type { Task } from "@prisma/client";

interface TaskCardProps {
  task: Task;
  onEdit: (taskId: string) => void;
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  return (
    <div className="task-card" onClick={() => onEdit(task.id)}>
      <h3>{task.title}</h3>
      <p>{task.description}</p>
      <span>{task.status}</span>
    </div>
  );
}
```

2. Use component trong page/component khác
3. Write component tests: `tests/unit/components/TaskCard.test.tsx`

### Add Database Migration

1. Modify Prisma schema: `prisma/schema.prisma`

```prisma
model Task {
  // ... existing fields
  priority String? // new field
}
```

2. Create and apply migration:

```bash
npx prisma migrate dev --name add_task_priority
```

3. Update TypeScript types (auto-generated)
4. Update seed data nếu cần

### Setup WebSocket Event

**Server-side** (`src/app/api/socket/route.ts` hoặc custom server):

```typescript
import { Server } from 'socket.io'

io.on('connection', (socket) => {
  socket.on('custom-event', (data) => {
    // Handle event
    io.to(`team:${data.teamId}`).emit('custom-event-response', data)
  })
})
```

**Client-side** (`src/hooks/useSocket.ts`):

```typescript
import { useEffect } from 'react'
import { io } from 'socket.io-client'

export function useSocket(teamId: string) {
  useEffect(() => {
    const socket = io()
    socket.emit('join-team', { teamId })

    socket.on('custom-event-response', (data) => {
      console.log('Received:', data)
    })

    return () => socket.disconnect()
  }, [teamId])
}
```

## Testing

### Run Tests

```bash
# All tests
npm run test

# Specific test file
npm run test tests/unit/services/task.test.ts

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Structure

```typescript
// tests/unit/services/task.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createTask } from '@/lib/services/task'
import { prisma } from '@/lib/db/client'

vi.mock('@/lib/db/client')

describe('Task Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should create task with default status BACKLOG', async () => {
    const mockTask = { id: '1', title: 'Test', status: 'BACKLOG' }
    vi.mocked(prisma.task.create).mockResolvedValue(mockTask as any)

    const result = await createTask({ title: 'Test', teamId: 'team1' })

    expect(result.status).toBe('BACKLOG')
    expect(prisma.task.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ status: 'BACKLOG' }),
    })
  })
})
```

## Troubleshooting

### Database Connection Issues

**Error**: `Can't reach database server`

**Solution**:

1. Check MySQL is running: `mysql -u root -p`
2. Verify DATABASE_URL in `.env.local`
3. Test connection: `npx prisma db pull`

### NextAuth Session Issues

**Error**: `[next-auth][error][SESSION_ERROR]`

**Solution**:

1. Regenerate NEXTAUTH_SECRET: `openssl rand -base64 32`
2. Clear cookies và restart server
3. Check NEXTAUTH_URL matches current URL

### WebSocket Not Connecting

**Error**: WebSocket connection fails

**Solution**:

1. Check if server listening on correct port
2. Verify CORS settings cho Socket.IO
3. Check browser console for connection errors
4. Test với Socket.IO test tool

### TypeScript Errors After Schema Change

**Error**: Type errors after modifying Prisma schema

**Solution**:

1. Regenerate Prisma Client: `npx prisma generate`
2. Restart TypeScript server trong VS Code: `Cmd+Shift+P` → "TypeScript: Restart TS Server"

## Performance Optimization

### Development Tips

1. **Use React DevTools**: Identify unnecessary re-renders
2. **Enable Prisma Query Logging**: Add `log: ['query']` to Prisma Client
3. **Monitor Bundle Size**: `npm run build` và check `.next/analyze`
4. **Profile WebSocket Events**: Use Chrome DevTools Network tab

### Production Checklist

- [ ] Build optimization: `npm run build`
- [ ] Environment variables configured
- [ ] Database connection pooling enabled
- [ ] Rate limiting configured
- [ ] Error tracking setup (Sentry hoặc similar)
- [ ] HTTPS enabled
- [ ] CORS properly configured
- [ ] Compress responses (gzip/brotli)

## Deployment

### Vercel (Recommended cho Next.js)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

**Note**: WebSocket với Socket.IO requires custom server, không compatible với Vercel serverless. Consider alternatives:

- Use Ably, Pusher (managed WebSocket services)
- Deploy to Docker/VPS với custom Node.js server
- Use Vercel for frontend + separate backend for WebSocket

### Docker (Alternative)

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t team-kanban .
docker run -p 3000:3000 --env-file .env.production team-kanban
```

## Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **NextAuth.js**: https://next-auth.js.org
- **Socket.IO**: https://socket.io/docs/v4
- **@dnd-kit**: https://docs.dndkit.com

## Support

For issues or questions:

1. Check [spec.md](spec.md) for requirements
2. Review [data-model.md](data-model.md) for schema
3. Check [api-contracts.md](contracts/api-contracts.md) for API reference
4. Open issue on repository

## Next Steps

After quickstart:

1. Review [plan.md](plan.md) for full technical context
2. Read [research.md](research.md) for technology decisions
3. Check [data-model.md](data-model.md) for database design
4. Explore [contracts/](contracts/) for API specifications
5. Start implementing features theo [tasks.md](tasks.md) (created by `/speckit.tasks` command)

**Happy Coding! 🚀**
