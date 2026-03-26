

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
    constructor(
        public statusCode: number,   // HTTP status code (404, 400, etc.)
        public code: string,         // Machine-readable code like 'PET_NOT_FOUND'
        message: string              // Human-readable message
    ) {
        super(message);
        this.name = 'AppError';
    }
}


export function errorHandler(
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    if (err instanceof ZodError) {
        const zodError = err as ZodError<unknown>;
        const issues = zodError.issues.map(
            (issue) => `${issue.path.join('.')}: ${issue.message}`
        );
        res.status(400).json({
            error: issues.join('; '),
            code: 'VALIDATION_ERROR',
        });
        return;
    }

    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            error: err.message,
            code: err.code,
        });
        return;
    }

    console.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal server error',
        code: 'INTERNAL_ERROR',
    });
}