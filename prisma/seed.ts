import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Clean existing data (optional - remove if you want to keep data)
  await prisma.taskStatusHistory.deleteMany({})
  await prisma.task.deleteMany({})
  await prisma.teamMember.deleteMany({})
  await prisma.team.deleteMany({})
  await prisma.user.deleteMany({})

  // Create test users
  const user1 = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
      displayName: 'Alice',
    },
  })

  const user2 = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
      displayName: 'Bob',
    },
  })

  console.log('✅ Created users:', user1.email, user2.email)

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

  console.log('✅ Created team:', team.name)

  // Create test tasks
  await prisma.task.createMany({
    data: [
      {
        title: 'Setup project',
        description: 'Initialize Next.js project with TypeScript',
        status: 'DONE',
        teamId: team.id,
        creatorId: user1.id,
        assigneeId: user1.id,
      },
      {
        title: 'Implement authentication',
        description: 'Add NextAuth.js with JWT strategy',
        status: 'IN_PROGRESS',
        teamId: team.id,
        creatorId: user1.id,
        assigneeId: user2.id,
      },
      {
        title: 'Design kanban board',
        description: 'Create UI components for kanban board',
        status: 'TODO',
        teamId: team.id,
        creatorId: user2.id,
      },
      {
        title: 'Setup WebSocket',
        description: 'Configure Socket.IO for realtime sync',
        status: 'BACKLOG',
        teamId: team.id,
        creatorId: user1.id,
      },
      {
        title: 'Write tests',
        description: 'Add E2E tests with Playwright',
        status: 'BACKLOG',
        teamId: team.id,
        creatorId: user2.id,
      },
    ],
  })

  console.log('✅ Created test tasks')
  console.log('Seed data created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
