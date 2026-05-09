import { NextRequest, NextResponse } from "next/server";
import { taskStore } from "@/lib/task-store";
import { Logger, AppError, ValidationError } from "@/lib/errors";
import { checkRateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { validators } from "@/lib/errors";

// Mock user ID for now (would come from authentication)
const MOCK_USER_ID = "mock-user-1";

// GET /api/tasks - Fetch all tasks (with rate limiting)
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitKey = getRateLimitKey(request, MOCK_USER_ID);
    const rateLimit = checkRateLimit(rateLimitKey);

    if (!rateLimit.allowed) {
      Logger.warn("Rate limit exceeded", { key: rateLimitKey });
      return NextResponse.json(
        {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests. Please try again later.",
          retryAfter: Math.ceil((rateLimit.resetTime - Date.now()) / 1000),
        },
        { status: 429, headers: { "Retry-After": String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)) } }
      );
    }

    Logger.info("Fetching tasks", { userId: MOCK_USER_ID });

    // Prefer PostgreSQL when configured, but fall back to local in-memory storage
    const { taskService } = await import("@/lib/db");
    const tasks = await taskService.getAllTasks(MOCK_USER_ID);
    
    Logger.info("Tasks fetched successfully", { count: tasks.length });
    return NextResponse.json(tasks, {
      headers: { "X-RateLimit-Remaining": String(rateLimit.remaining) },
    });
  } catch (error) {
    if (error instanceof AppError) {
      Logger.warn(error.message, { code: error.code });
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.statusCode }
      );
    }

    Logger.warn("Task database unavailable, using fallback store.", error);
    try {
      const tasks = taskStore.list(MOCK_USER_ID);
      Logger.info("Tasks fetched from fallback store", { count: tasks.length });
      return NextResponse.json(tasks);
    } catch (fallbackError) {
      Logger.error("Failed to fetch tasks from fallback store", fallbackError);
      return NextResponse.json(
        { code: "INTERNAL_ERROR", message: "Failed to fetch tasks" },
        { status: 500 }
      );
    }
  }
}

// POST /api/tasks - Create a new task (with validation and rate limiting)
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitKey = getRateLimitKey(request, MOCK_USER_ID);
    const rateLimit = checkRateLimit(rateLimitKey);

    if (!rateLimit.allowed) {
      Logger.warn("Rate limit exceeded on task creation", { key: rateLimitKey });
      return NextResponse.json(
        {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests. Please try again later.",
          retryAfter: Math.ceil((rateLimit.resetTime - Date.now()) / 1000),
        },
        { status: 429, headers: { "Retry-After": String(Math.ceil((rateLimit.resetTime - Date.now()) / 1000)) } }
      );
    }

    const body = await request.json();
    Logger.info("Creating task", { title: body.title });

    // Validate input
    const validated = validators.validateTaskInput(body);

    const taskInput = {
      title: validated.title,
      description: validated.description,
      status: validated.status,
      priority: validated.priority,
      dueDate: validated.dueDate,
      createdBy: MOCK_USER_ID,
      assignedToId: validated.assignedToId,
    };

    // Try PostgreSQL first
    try {
      const { taskService } = await import("@/lib/db");
      const task = await taskService.createTask(taskInput);
      Logger.info("Task created in PostgreSQL", { taskId: task.id });
      return NextResponse.json(task, { status: 201 });
    } catch (dbError) {
      Logger.warn("PostgreSQL unavailable, creating task in fallback store", dbError);
      const task = taskStore.create({
        title: validated.title,
        description: validated.description,
        status: validated.status as any,
        priority: validated.priority as any,
        dueDate: validated.dueDate,
        createdById: MOCK_USER_ID,
        assignedToId: validated.assignedToId,
      });

      Logger.info("Task created in fallback store", { taskId: task.id });
      return NextResponse.json(task, { status: 201 });
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      Logger.warn("Validation error on task creation", { error: error.message });
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.statusCode }
      );
    }

    if (error instanceof AppError) {
      Logger.warn(error.message, { code: error.code });
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.statusCode }
      );
    }

    Logger.error("Unexpected error creating task", error);
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Failed to create task" },
      { status: 500 }
    );
  }
}
