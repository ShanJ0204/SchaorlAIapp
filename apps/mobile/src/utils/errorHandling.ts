export interface AppError {
  message: string;
  code?: string;
  retryable: boolean;
  userFriendly: boolean;
}

export class ErrorHandler {
  static createUserFriendlyError(error: any): AppError {
    // Network errors
    if (error.networkError) {
      return {
        message: 'Unable to connect to the server. Please check your internet connection.',
        code: 'NETWORK_ERROR',
        retryable: true,
        userFriendly: true
      };
    }

    // GraphQL errors
    if (error.graphQLErrors && error.graphQLErrors.length > 0) {
      const graphQLError = error.graphQLErrors[0];
      return {
        message: graphQLError.message || 'A server error occurred.',
        code: graphQLError.extensions?.code || 'GRAPHQL_ERROR',
        retryable: false,
        userFriendly: true
      };
    }

    // Authentication errors
    if (error.message?.includes('Unauthorized') || error.message?.includes('401')) {
      return {
        message: 'Your session has expired. Please log in again.',
        code: 'AUTH_ERROR',
        retryable: false,
        userFriendly: true
      };
    }

    // Validation errors
    if (error.message?.includes('validation') || error.message?.includes('invalid')) {
      return {
        message: 'Please check your input and try again.',
        code: 'VALIDATION_ERROR',
        retryable: false,
        userFriendly: true
      };
    }

    // Generic error
    return {
      message: error.message || 'An unexpected error occurred.',
      code: 'UNKNOWN_ERROR',
      retryable: true,
      userFriendly: false
    };
  }

  static shouldRetry(error: AppError, retryCount: number, maxRetries: number = 3): boolean {
    return error.retryable && retryCount < maxRetries;
  }

  static getRetryDelay(retryCount: number, baseDelay: number = 1000): number {
    return baseDelay * Math.pow(2, retryCount);
  }

  static logError(error: any, context?: string) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${context ? `[${context}] ` : ''}${error.message || error}`;
    
    console.error(logMessage);
    
    if (error.stack) {
      console.error(error.stack);
    }

    // In production, you might want to send this to a logging service
    // Example: LoggingService.logError(error, context);
  }
}