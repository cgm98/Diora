export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export class AppError extends Error {
  // Declarado en la base (no solo en ValidationError) para que el error
  // handler pueda leerlo de forma uniforme vía `err instanceof AppError`
  // sin un narrowing adicional a ValidationError.
  public details?: ValidationErrorDetail[];

  constructor(
    message: string,
    public readonly status: number = 500,
    public readonly code: string = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Recurso no encontrado') {
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string = 'Datos inválidos', details?: ValidationErrorDetail[]) {
    super(message, 400, 'VALIDATION_FAILED');
    this.name = 'ValidationError';
    this.details = details;
  }
}
