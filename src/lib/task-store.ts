import type { Priority, Task, TaskStatus } from "@/types";

type TaskInput = {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  dueDate?: Date | null;
  startDate?: Date | null;
  completedAt?: Date | null;
  teamId?: string;
  createdById?: string;
  assignedToId?: string | null;
};

const now = new Date();

const fallbackTasks: Task[] = [
  {
    id: "task-1",
    title: "Design dashboard mockups",
    description: "Create high-fidelity mockups for the main dashboard layout",
    status: "IN_PROGRESS",
    priority: "HIGH",
    dueDate: new Date(now.getFullYear(), now.getMonth(), 15),
    startDate: now,
    completedAt: null,
    teamId: "team-1",
    createdById: "mock-user-1",
    assignedToId: "mock-user-1",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "task-2",
    title: "Setup database schema",
    description: "Configure PostgreSQL and Prisma ORM for the project",
    status: "PENDING",
    priority: "URGENT",
    dueDate: new Date(now.getFullYear(), now.getMonth(), 10),
    startDate: now,
    completedAt: null,
    teamId: "team-1",
    createdById: "mock-user-1",
    assignedToId: "mock-user-1",
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "task-3",
    title: "Review code changes",
    description: "Code review for the authentication module",
    status: "COMPLETED",
    priority: "MEDIUM",
    dueDate: new Date(now.getFullYear(), now.getMonth(), 5),
    startDate: now,
    completedAt: now,
    teamId: "team-1",
    createdById: "mock-user-1",
    assignedToId: "mock-user-1",
    createdAt: now,
    updatedAt: now,
  },
];

const taskMap = new Map<string, Task>(fallbackTasks.map((task) => [task.id, task]));

function cloneTask(task: Task): Task {
  return {
    ...task,
    dueDate: task.dueDate ? new Date(task.dueDate) : null,
    startDate: task.startDate ? new Date(task.startDate) : null,
    completedAt: task.completedAt ? new Date(task.completedAt) : null,
    createdAt: new Date(task.createdAt),
    updatedAt: new Date(task.updatedAt),
  };
}

function buildTask(input: TaskInput, existing?: Task): Task {
  const now = new Date();
  const completedAt =
    input.completedAt !== undefined
      ? input.completedAt
      : input.status === "COMPLETED"
        ? now
        : null;

  return {
    id: existing?.id ?? `task-${Date.now()}`,
    title: input.title ?? existing?.title ?? "Untitled task",
    description: input.description ?? existing?.description ?? null,
    status: input.status ?? existing?.status ?? "PENDING",
    priority: input.priority ?? existing?.priority ?? "MEDIUM",
    dueDate: input.dueDate ?? existing?.dueDate ?? null,
    startDate: input.startDate ?? existing?.startDate ?? now,
    completedAt,
    teamId: input.teamId ?? existing?.teamId ?? "team-1",
    createdById: input.createdById ?? existing?.createdById ?? "mock-user-1",
    assignedToId:
      input.assignedToId !== undefined
        ? input.assignedToId
        : existing?.assignedToId ?? null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export const taskStore = {
  list(userId: string): Task[] {
    return Array.from(taskMap.values())
      .filter((task) => task.createdById === userId || task.assignedToId === userId)
      .map(cloneTask)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },

  create(input: TaskInput): Task {
    const task = buildTask(input);
    taskMap.set(task.id, task);
    return cloneTask(task);
  },

  update(taskId: string, input: Partial<TaskInput>): Task | null {
    const existing = taskMap.get(taskId);
    if (!existing) return null;

    const updated = buildTask(
      {
        title: input.title ?? existing.title,
        description: input.description ?? existing.description ?? undefined,
        status: input.status ?? existing.status,
        priority: input.priority ?? existing.priority,
        dueDate: input.dueDate ?? existing.dueDate,
        startDate: existing.startDate,
        completedAt:
          input.completedAt !== undefined
            ? input.completedAt
            : input.status === "COMPLETED"
              ? new Date()
              : input.status
                ? null
                : existing.completedAt,
        teamId: existing.teamId,
        createdById: existing.createdById,
        assignedToId:
          input.assignedToId !== undefined ? input.assignedToId : existing.assignedToId,
      },
      existing
    );

    taskMap.set(taskId, updated);
    return cloneTask(updated);
  },

  delete(taskId: string): boolean {
    return taskMap.delete(taskId);
  },

  get(taskId: string): Task | null {
    const task = taskMap.get(taskId);
    return task ? cloneTask(task) : null;
  },
};
