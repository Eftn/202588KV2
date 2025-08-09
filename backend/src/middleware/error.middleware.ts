import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';

interface ErrorResponse {
    error: string;
    message: string;
    details?: any;
    stack?: string;
}

export class AppError extends Error {
    statusCode: number;
    isOperational: boolean;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

export const errorHandler = (
    err: Error | AppError | ZodError | Prisma.PrismaClientKnownRequestError,
    req: Request,
    res: Response,
    _next: NextFunction
) => {
    let statusCode = 500;
    let response: ErrorResponse = {
        error: 'Internal Server Error',
        message: 'Something went wrong',
    };

    // Handle different error types
    if (err instanceof AppError) {
        statusCode = err.statusCode;
        response = {
            error: err.name,
            message: err.message,
        };
    } else if (err instanceof ZodError) {
        statusCode = 400;
        response = {
            error: 'Validation Error',
            message: 'Invalid request data',
            details: err.errors,
        };
    } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        statusCode = 400;
        response = {
            error: 'Database Error',
            message: handlePrismaError(err),
        };
    } else if (err instanceof Prisma.PrismaClientValidationError) {
        statusCode = 400;
        response = {
            error: 'Validation Error',
            message: 'Invalid data provided',
        };
    } else if (err instanceof Error) {
        response = {
            error: err.name || 'Error',
            message: err.message,
        };
    }

    // Add stack trace in development
    if (process.env.NODE_ENV === 'development' && err.stack) {
        response.stack = err.stack;
    }

    // Log error
    console.error(`[${new Date().toISOString()}] Error:`, {
        method: req.method,
        path: req.path,
        statusCode,
        error: response.error,
        message: response.message,
        stack: err.stack,
    });

    res.status(statusCode).json(response);
};

function handlePrismaError(error: Prisma.PrismaClientKnownRequestError): string {
    switch (error.code) {
        case 'P2002':
            const field = (error.meta?.target as string[])?.join(', ') || 'field';
            return `Unique constraint violation on ${field}`;
        case 'P2003':
            return 'Foreign key constraint violation';
        case 'P2025':
            return 'Record not found';
        case 'P2016':
            return 'Query interpretation error';
        default:
            return 'Database operation failed';
    }
}

// Async error wrapper
export const asyncHandler = (fn: Function) => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};