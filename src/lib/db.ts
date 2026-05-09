// @ts-ignore - PrismaClient is generated after database setup
import { PrismaClient } from "@prisma/client";

// Avoid instantiating PrismaClient multiple times in development
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ["query", "error", "warn"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Task service functions
export const taskService = {
  // Get all tasks for a user
  async getAllTasks(userId: string) {
    return prisma.task.findMany({
      where: {
        OR: [
          { createdBy: userId },
          { assignedToId: userId },
        ],
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 3,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  },

  // Get a single task
  async getTask(taskId: string) {
    return prisma.task.findUnique({
      where: { id: taskId },
      include: {
        creator: true,
        assignedTo: true,
        tags: {
          include: {
            tag: true,
          },
        },
        comments: {
          include: {
            author: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        attachments: true,
        activities: {
          orderBy: {
            createdAt: "desc",
          },
          take: 10,
        },
      },
    });
  },

  // Create a task
  async createTask(data: {
    title: string;
    description?: string;
    status: string;
    priority: string;
    dueDate?: Date;
    createdBy: string;
    assignedToId?: string;
    teamId?: string;
  }) {
    return prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status as any,
        priority: data.priority as any,
        dueDate: data.dueDate,
        createdBy: data.createdBy,
        assignedToId: data.assignedToId,
        teamId: data.teamId,
      },
      include: {
        creator: true,
        assignedTo: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });
  },

  // Update a task
  async updateTask(
    taskId: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      priority?: string;
      dueDate?: Date;
      assignedToId?: string | null;
    }
  ) {
    return prisma.task.update({
      where: { id: taskId },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.status && { status: data.status as any }),
        ...(data.priority && { priority: data.priority as any }),
        ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
        ...(data.assignedToId !== undefined && { assignedToId: data.assignedToId }),
      },
      include: {
        creator: true,
        assignedTo: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });
  },

  // Delete a task
  async deleteTask(taskId: string) {
    return prisma.task.delete({
      where: { id: taskId },
    });
  },

  // Get tasks by status
  async getTasksByStatus(userId: string, status: string) {
    return prisma.task.findMany({
      where: {
        OR: [
          { createdBy: userId },
          { assignedToId: userId },
        ],
        status: status as any,
      },
      include: {
        creator: true,
        assignedTo: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        dueDate: "asc",
      },
    });
  },

  // Get overdue tasks
  async getOverdueTasks(userId: string) {
    return prisma.task.findMany({
      where: {
        OR: [
          { createdBy: userId },
          { assignedToId: userId },
        ],
        dueDate: {
          lt: new Date(),
        },
        status: {
          not: "COMPLETED",
        },
      },
      include: {
        creator: true,
        assignedTo: true,
      },
      orderBy: {
        dueDate: "asc",
      },
    });
  },
};

// User service functions
export const userService = {
  async getUser(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      include: {
        teams: {
          include: {
            team: true,
          },
        },
        tasks: {
          take: 5,
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });
  },

  async createUser(data: {
    email: string;
    name?: string;
    image?: string;
    password?: string;
  }) {
    return prisma.user.create({
      data,
    });
  },

  async getUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  },
};

// Team service functions
export const teamService = {
  async getTeam(teamId: string) {
    return prisma.team.findUnique({
      where: { id: teamId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
          },
        },
        tasks: {
          take: 10,
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });
  },

  async createTeam(data: {
    name: string;
    description?: string;
    ownerId: string;
  }) {
    return prisma.team.create({
      data: {
        name: data.name,
        description: data.description,
        members: {
          create: {
            userId: data.ownerId,
            role: "OWNER",
          },
        },
      },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });
  },
};
