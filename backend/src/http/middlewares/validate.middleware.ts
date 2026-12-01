import { Request, Response, NextFunction } from 'express';
import { ZodType } from 'zod';
import { ValidationError } from '../../domain/errors.js';

// Valida req.body contra un esquema zod en el límite HTTP, antes de que
// llegue al servicio. No reemplaza req.body por el valor parseado/transformado
// de zod: solo decide pasa/no-pasa, para no arriesgar que algo downstream
// dependa de la forma exacta pre-parse del body.
export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join('.') : '(root)',
        message: issue.message
      }));
      return next(new ValidationError('Datos inválidos', details));
    }
    next();
  };
}
