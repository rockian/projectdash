import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error('Error:', err);

  if (err instanceof SyntaxError && err.message.includes('JSON')) {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Invalid JSON payload' }
    });
  }

  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' }
  });
}