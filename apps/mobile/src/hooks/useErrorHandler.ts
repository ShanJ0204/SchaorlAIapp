import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { ErrorHandler, AppError } from '../utils/errorHandling';

export const useErrorHandler = () => {
  const [error, setError] = useState<AppError | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const handleError = useCallback((error: any, context?: string) => {
    ErrorHandler.logError(error, context);
    const appError = ErrorHandler.createUserFriendlyError(error);
    setError(appError);
    
    // Show user-friendly alert for critical errors
    if (appError.userFriendly && !appError.retryable) {
      Alert.alert('Error', appError.message);
    }
    
    return appError;
  }, []);

  const retry = useCallback(async (operation: () => Promise<any>, maxRetries: number = 3) => {
    if (!error || !ErrorHandler.shouldRetry(error, retryCount, maxRetries)) {
      return false;
    }

    const delay = ErrorHandler.getRetryDelay(retryCount);
    
    return new Promise((resolve) => {
      setTimeout(async () => {
        try {
          setRetryCount(prev => prev + 1);
          await operation();
          setError(null);
          setRetryCount(0);
          resolve(true);
        } catch (retryError) {
          const newError = handleError(retryError, 'Retry attempt');
          resolve(false);
        }
      }, delay);
    });
  }, [error, retryCount, handleError]);

  const clearError = useCallback(() => {
    setError(null);
    setRetryCount(0);
  }, []);

  const showUserFeedback = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const title = type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Info';
    Alert.alert(title, message);
  }, []);

  return {
    error,
    retryCount,
    handleError,
    retry,
    clearError,
    showUserFeedback,
    canRetry: error ? ErrorHandler.shouldRetry(error, retryCount) : false
  };
};