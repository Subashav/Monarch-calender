// Production-grade error handling and utilities

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code: string = "INTERNAL_ERROR"
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = "Resource") {
    super(`${resource} not found`, 404, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = "Unauthorized") {
    super(message, 401, "UNAUTHORIZED");
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = "Forbidden") {
    super(message, 403, "FORBIDDEN");
    this.name = "ForbiddenError";
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfter: number = 60) {
    super(
      `Rate limit exceeded. Retry after ${retryAfter} seconds`,
      429,
      "RATE_LIMIT_EXCEEDED"
    );
    this.name = "RateLimitError";
  }
}

// Logger utility
export class Logger {
  static log(level: "info" | "warn" | "error", message: string, data?: unknown) {
    const timestamp = new Date().toISOString();
    const logEntry: Record<string, any> = {
      timestamp,
      level,
      message,
    };
    if (data) {
      logEntry.data = data;
    }
    console.log(JSON.stringify(logEntry));
  }

  static info(message: string, data?: unknown) {
    this.log("info", message, data);
  }

  static warn(message: string, data?: unknown) {
    this.log("warn", message, data);
  }

  static error(message: string, error?: unknown) {
    const errorData = error instanceof Error ? error.message : String(error);
    this.log("error", message, { error: errorData });
  }
}

// Validation utilities
export const validators = {
  isEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  isString: (value: unknown): value is string => typeof value === "string",

  isNonEmptyString: (value: unknown): value is string =>
    validators.isString(value) && value.trim().length > 0,

  isValidTaskStatus: (
    status: unknown
  ): status is "PENDING" | "IN_PROGRESS" | "REVIEW" | "COMPLETED" => {
    return ["PENDING", "IN_PROGRESS", "REVIEW", "COMPLETED"].includes(String(status));
  },

  isValidPriority: (
    priority: unknown
  ): priority is "LOW" | "MEDIUM" | "HIGH" | "URGENT" => {
    return ["LOW", "MEDIUM", "HIGH", "URGENT"].includes(String(priority));
  },

  isValidDate: (date: unknown): boolean => {
    if (!validators.isString(date)) return false;
    try {
      const d = new Date(date);
      return d instanceof Date && !isNaN(d.getTime());
    } catch {
      return false;
    }
  },

  validateTaskInput: (body: unknown) => {
    if (typeof body !== "object" || body === null) {
      throw new ValidationError("Invalid request body");
    }

    const { title, description, priority, status, dueDate, assignedToId } = body as Record<
      string,
      unknown
    >;

    if (!validators.isNonEmptyString(title)) {
      throw new ValidationError("Title is required and must be non-empty");
    }

    if (title.length > 255) {
      throw new ValidationError("Title must be less than 255 characters");
    }

    if (description !== undefined && description !== null) {
      if (!validators.isString(description)) {
        throw new ValidationError("Description must be a string");
      }
      if (description.length > 5000) {
        throw new ValidationError("Description must be less than 5000 characters");
      }
    }

    if (priority !== undefined && !validators.isValidPriority(priority)) {
      throw new ValidationError("Invalid priority value");
    }

    if (status !== undefined && !validators.isValidTaskStatus(status)) {
      throw new ValidationError("Invalid status value");
    }

    if (dueDate !== undefined && dueDate !== null && !validators.isValidDate(dueDate)) {
      throw new ValidationError("Invalid due date format");
    }

    if (assignedToId !== undefined && assignedToId !== null) {
      if (!validators.isNonEmptyString(assignedToId)) {
        throw new ValidationError("Invalid assigned user ID");
      }
    }

    return {
      title: title as string,
      description: (description as string) || undefined,
      priority: (priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT") || "MEDIUM",
      status: (status as "PENDING" | "IN_PROGRESS" | "REVIEW" | "COMPLETED") || "PENDING",
      dueDate: dueDate ? new Date(dueDate as string) : undefined,
      assignedToId: (assignedToId as string) || undefined,
    };
  },
};
