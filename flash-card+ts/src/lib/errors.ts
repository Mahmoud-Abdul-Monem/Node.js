export class AppError extends Error {
    readonly statusCode: number;
    readonly details?: unknown;

    constructor(message: string, statusCode: number, details?: unknown) {
        super(message);
        this.name = new.target.name;
        this.statusCode = statusCode;
        this.details = details;
    }
}

export class NotFoundError extends AppError {
    constructor(message = "Resource not found", details?: unknown) {
        super(message, 404, details);
    }
}

export class Unauthenticated extends AppError {
    constructor(message = "Unauthorized user", details?: unknown) {
        super(message, 401, details);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = "Not authorized to perform this action", details?: unknown) {
        super(message, 403, details);
    }
}

export class ConflictError extends AppError {
    constructor(message = "Resource already exists", details?: unknown) {
        super(message, 409, details);
    }
}

export class UnprocessableError extends AppError {
    constructor(message = "Unprocessable entity", details?: unknown) {
        super(message, 422, details);
    }
}