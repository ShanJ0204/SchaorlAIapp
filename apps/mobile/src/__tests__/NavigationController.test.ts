import { NavigationController } from '../navigation/NavigationController';

describe('NavigationController', () => {
  const mockUser = {
    id: '1',
    email: 'test@example.com',
    fullName: 'Test User',
    profileCompleted: false,
    onboardingCompleted: false,
  };

  describe('determineNextScreen', () => {
    it('should return ProfileCompletion when profile is not completed', () => {
      const decision = NavigationController.determineNextScreen(mockUser);
      
      expect(decision.screen).toBe('ProfileCompletion');
      expect(decision.canRetry).toBe(true);
      expect(decision.params).toEqual({ user: mockUser });
    });

    it('should return Onboarding when profile is completed but onboarding is not', () => {
      const userWithProfile = { ...mockUser, profileCompleted: true };
      const decision = NavigationController.determineNextScreen(userWithProfile);
      
      expect(decision.screen).toBe('Onboarding');
      expect(decision.canRetry).toBe(true);
      expect(decision.params).toEqual({ user: userWithProfile });
    });

    it('should return Dashboard when both profile and onboarding are completed', () => {
      const completeUser = { 
        ...mockUser, 
        profileCompleted: true, 
        onboardingCompleted: true 
      };
      const decision = NavigationController.determineNextScreen(completeUser);
      
      expect(decision.screen).toBe('Dashboard');
      expect(decision.canRetry).toBe(false);
      expect(decision.params).toEqual({ user: completeUser });
    });

    it('should return Error when user is null', () => {
      const decision = NavigationController.determineNextScreen(null);
      
      expect(decision.screen).toBe('Error');
      expect(decision.canRetry).toBe(true);
      expect(decision.params.message).toBe('User authentication required');
    });
  });

  describe('handleNavigationError', () => {
    it('should increment retry count and call onRetry', async () => {
      const error = new Error('Test error');
      const initialState = NavigationController.createInitialNavigationState('Test');
      const mockOnRetry = jest.fn().mockResolvedValue(undefined);

      const newState = await NavigationController.handleNavigationError(
        error,
        initialState,
        mockOnRetry
      );

      expect(newState.retryCount).toBe(1);
      expect(newState.lastError).toBe('Test error');
      
      // Wait for setTimeout to execute
      await new Promise(resolve => setTimeout(resolve, 1100));
      expect(mockOnRetry).toHaveBeenCalled();
    });

    it('should not retry after max attempts', async () => {
      const error = new Error('Test error');
      const initialState = {
        ...NavigationController.createInitialNavigationState('Test'),
        retryCount: 3
      };
      const mockOnRetry = jest.fn().mockResolvedValue(undefined);

      const newState = await NavigationController.handleNavigationError(
        error,
        initialState,
        mockOnRetry
      );

      expect(newState.retryCount).toBe(4);
      
      // Wait a bit to ensure onRetry is not called
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(mockOnRetry).not.toHaveBeenCalled();
    });
  });

  describe('createInitialNavigationState', () => {
    it('should create initial state with correct properties', () => {
      const state = NavigationController.createInitialNavigationState('TestScreen');
      
      expect(state.currentScreen).toBe('TestScreen');
      expect(state.retryCount).toBe(0);
      expect(state.previousScreen).toBeUndefined();
      expect(state.lastError).toBeUndefined();
    });
  });

  describe('updateNavigationState', () => {
    it('should update state correctly', () => {
      const currentState = NavigationController.createInitialNavigationState('OldScreen');
      const newState = NavigationController.updateNavigationState(currentState, 'NewScreen');
      
      expect(newState.currentScreen).toBe('NewScreen');
      expect(newState.previousScreen).toBe('OldScreen');
      expect(newState.retryCount).toBe(0);
      expect(newState.lastError).toBeUndefined();
    });
  });

  describe('getManualNavigationOptions', () => {
    it('should return profile completion option for incomplete profile', () => {
      const options = NavigationController.getManualNavigationOptions(mockUser);
      
      expect(options).toHaveLength(1);
      expect(options[0].label).toBe('Complete Profile');
      expect(options[0].screen).toBe('ProfileCompletion');
    });

    it('should return multiple options for completed profile', () => {
      const userWithProfile = { ...mockUser, profileCompleted: true };
      const options = NavigationController.getManualNavigationOptions(userWithProfile);
      
      expect(options).toHaveLength(2);
      expect(options[0].label).toBe('View Onboarding');
      expect(options[1].label).toBe('Go to Dashboard');
    });

    it('should return empty array for null user', () => {
      const options = NavigationController.getManualNavigationOptions(null);
      expect(options).toHaveLength(0);
    });
  });
});