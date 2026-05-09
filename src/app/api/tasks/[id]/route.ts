import { NextRequest, NextResponse } from "next/server";
import { taskStore } from "@/lib/task-store";
import { Logger, AppError, ValidationError } from "@/lib/errors";
import { checkRateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { validators } from "@/lib/errors";

// PUT /api/tasks/[id] - Update a task (with validation and rate limiting)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const rateLimitKey = getRateLimitKey(request);
    const rateLimit = checkRateLimit(rateLimitKey);

    if (!rateLimit.allowed) {
      Logger.warn("Rate limit exceeded on task update", { key: rateLimitKey });
      return NextResponse.json(
        {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests. Please try again later.",
        },
        { status: 429 }
      );
    }

    const { id: taskId } = await params;

    if (!validators.isNonEmptyString(taskId)) {
      return NextResponse.json(
        { code: "VALIDATION_ERROR", message: "Invalid task ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    Logger.info("Updating task", { taskId });

    // Validate input (allow partial updates)
    const validated = validators.validateTaskInput(body);

    const updatePayload = {
      title: validated.title,
      description: validated.description,
      status: validated.status,
      priority: validated.priority,
      dueDate: validated.dueDate,
      assignedToId: validated.assignedToId,
    };

    // Try PostgreSQL first
    try {
      const { taskService } = await import("@/lib/db");
      const task = await taskService.updateTask(taskId, updatePayload);
      Logger.info("Task updated in PostgreSQL", { taskId });
      return NextResponse.json(task);
    } catch (dbError) {
      Logger.warn("PostgreSQL unavailable, updating task in fallback store", dbError);
      const task = taskStore.update(taskId, {
        title: validated.title,
        description: validated.description,
        status: validated.status as any,
        priority: validated.priority as any,
        dueDate: validated.dueDate,
        assignedToId: validated.assignedToId,
      });

      if (!task) {
        Logger.warn("Task not found for update", { taskId });
        return NextResponse.json(
          { code: "NOT_FOUND", message: "Task not found" },
          { status: 404 }
        );
      }

      Logger.info("Task updated in fallback store", { taskId });
      return NextResponse.json(task);
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      Logger.warn("Validation error on task update", { error: error.message });
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.statusCode }
      );
    }

    Logger.error("Error updating task", error);
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Failed to update task" },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/[id] - Delete a task (with rate limiting)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const rateLimitKey = getRateLimitKey(request);
    const rateLimit = checkRateLimit(rateLimitKey);

    if (!rateLimit.allowed) {
      Logger.warn("Rate limit exceeded on task deletion", { key: rateLimitKey });
      return NextResponse.json(
        {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests. Please try again later.",
        },
        { status: 429 }
      );
    }

    const { id: taskId } = await params;

    if (!validators.isNonEmptyString(taskId)) {
      return NextResponse.json(
        { code: "VALIDATION_ERROR", message: "Invalid task ID" },
        { status: 400 }
      );
    }

    Logger.info("Deleting task", { taskId });

    // Try PostgreSQL first
    try {
      const { taskService } = await import("@/lib/db");
      await taskService.deleteTask(taskId);
      Logger.info("Task deleted from PostgreSQL", { taskId });
      return NextResponse.json({ success: true });
    } catch (dbError) {
      Logger.warn("PostgreSQL unavailable, deleting task in fallback store", dbError);
      const deleted = taskStore.delete(taskId);
      if (!deleted) {
        Logger.warn("Task not found for deletion", { taskId });
        return NextResponse.json(
          { code: "NOT_FOUND", message: "Task not found" },
          { status: 404 }
        );
      }

      Logger.info("Task deleted from fallback store", { taskId });
      return NextResponse.json({ success: true });
    }
  } catch (error) {
    Logger.error("Error deleting task", error);
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Failed to delete task" },
      { status: 500 }
    );
  }
}
