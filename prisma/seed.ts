import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Create demo user
  const user = await prisma.user.create({
    data: {
      id: "mock-user-1",
      email: "demo@calendrhub.com",
      name: "Demo User",
      role: "USER",
    },
  });

  console.log("✅ Created user:", user.email);

  // Create demo tasks
  const tasks = await Promise.all([
    prisma.task.create({
      data: {
        title: "Design dashboard mockups",
        description: "Create high-fidelity mockups for the main dashboard layout",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: new Date(2026, 4, 15), // May 15, 2026
        createdBy: user.id,
        assignedToId: user.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Setup database schema",
        description: "Configure PostgreSQL and Prisma ORM for the project",
        status: "COMPLETED",
        priority: "URGENT",
        dueDate: new Date(2026, 4, 10), // May 10, 2026
        createdBy: user.id,
        assignedToId: user.id,
        completedAt: new Date(),
      },
    }),
    prisma.task.create({
      data: {
        title: "Implement real-time updates",
        description: "Add Socket.io for real-time task updates across clients",
        status: "PENDING",
        priority: "HIGH",
        dueDate: new Date(2026, 4, 20), // May 20, 2026
        createdBy: user.id,
      },
    }),
    prisma.task.create({
      data: {
        title: "Add authentication",
        description: "Implement NextAuth with Google OAuth provider",
        status: "PENDING",
        priority: "MEDIUM",
        dueDate: new Date(2026, 4, 25), // May 25, 2026
        createdBy: user.id,
      },
    }),
  ]);

  console.log(`✅ Created ${tasks.length} demo tasks`);

  console.log("🎉 Database seed completed!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
