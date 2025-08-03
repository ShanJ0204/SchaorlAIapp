import { ErrorHandler } from '../utils/errorHandling';

describe('ErrorHandler', () => {
  describe('createUserFriendlyError', () => {
    it('should handle network errors', () => {
      const networkError = {
        networkError: { message: 'Network request failed' }
      };
      
      const result = ErrorHandler.createUserFriendlyError(networkError);
      
      expect(result.message).toBe('Unable to connect to the server. Please check your internet connection.');
      expect(result.code).toBe('NETWORK_ERROR');
      expect(result.retryable).toBe(true);
      expect(result.userFriendly).toBe(true);
    });

    it('should handle GraphQL errors', () => {
      const graphQLError = {
        graphQLErrors: [{
          message: 'User not found',
          extensions: { code: 'USER_NOT_FOUND' }
        }]
      };
      
      const result = ErrorHandler.createUserFriendlyError(graphQLError);
      
      expect(result.message).toBe('User not found');
      expect(result.code).toBe('USER_NOT_FOUND');
      expect(result.retryable).toBe(false);
      expect(result.userFriendly).toBe(true);
    });

    it('should handle authentication errors', () => {
      const authError = { message: 'Unauthorized access' };
      
      const result = ErrorHandler.createUserFriendlyError(authError);
      
      expect(result.message).toBe('Your session has expired. Please log in again.');
      expect(result.code).toBe('AUTH_ERROR');
      expect(result.retryable).toBe(false);
      expect(result.userFriendly).toBe(true);
    });

    it('should handle validation errors', () => {
      const validationError = { message: 'Invalid email format' };
      
      const result = ErrorHandler.createUserFriendlyError(validationError);
      
      expect(result.message).toBe('Please check your input and try again.');
      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.retryable).toBe(false);
      expect(result.userFriendly).toBe(true);
    });

    it('should handle unknown errors', () => {
      const unknownError = { message: 'Something unexpected happened' };
      
      const result = ErrorHandler.createUserFriendlyError(unknownError);
      
      expect(result.message).toBe('Something unexpected happened');
      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.retryable).toBe(true);
      expect(result.userFriendly).toBe(false);
    });
  });

  describe('shouldRetry', () => {
    it('should return true for retryable errors under max retries', () => {
      const error = {
        message: 'Test error',
        retryable: true,
        userFriendly: true
      };
      
      expect(ErrorHandler.shouldRetry(error, 1, 3)).toBe(true);
      expect(ErrorHandler.shouldRetry(error, 2, 3)).toBe(true);
    });

    it('should return false for non-retryable errors', () => {
      const error = {
        message: 'Test error',
        retryable: false,
        userFriendly: true
      };
      
      expect(ErrorHandler.shouldRetry(error, 1, 3)).toBe(false);
    });

    it('should return false when max retries exceeded', () => {
      const error = {
        message: 'Test error',
        retryable: true,
        userFriendly: true
      };
      
      expect(ErrorHandler.shouldRetry(error, 3, 3)).toBe(false);
      expect(ErrorHandler.shouldRetry(error, 4, 3)).toBe(false);
    });
  });

  describe('getRetryDelay', () => {
    it('should calculate exponential backoff correctly', () => {
      expect(ErrorHandler.getRetryDelay(0, 1000)).toBe(1000);
      expect(ErrorHandler.getRetryDelay(1, 1000)).toBe(2000);
      expect(ErrorHandler.getRetryDelay(2, 1000)).toBe(4000);
      expect(ErrorHandler.getRetryDelay(3, 1000)).toBe(8000);
    });

    it('should use default base delay', () => {
      expect(ErrorHandler.getRetryDelay(1)).toBe(2000);
    });
  });

  describe('logError', () => {
    let consoleSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    });

    afterEach(() => {
      consoleSpy.mockRestore();
    });

    it('should log error with context', () => {
      const error = new Error('Test error');
      ErrorHandler.logError(error, 'Test context');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[Test context] Test error')
      );
    });

    it('should log error without context', () => {
      const error = new Error('Test error');
      ErrorHandler.logError(error);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Test error')
      );
    });

    it('should log stack trace when available', () => {
      const error = new Error('Test error');
      ErrorHandler.logError(error);
      
      expect(consoleSpy).toHaveBeenCalledTimes(2); // Once for message, once for stack
    });
  });
});