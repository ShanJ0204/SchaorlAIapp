import { User } from '../contexts/AuthContext';
import { NavigationState, NavigationDecision } from '../types/navigation';



export class NavigationController {
  private static readonly MAX_RETRY_COUNT = 3;
  private static readonly RETRY_DELAY_BASE = 1000; // 1 second

  static determineNextScreen(
    user: User | null,
    navigationState?: NavigationState
  ): NavigationDecision {
    try {
      // If no user, should not reach this point but handle gracefully
      if (!user) {
        return {
          screen: 'Error',
          params: { message: 'User authentication required' },
          canRetry: true
        };
      }

      // Check if profile is incomplete
      if (!user.profileCompleted) {
        return {
          screen: 'ProfileCompletion',
          params: { user },
          canRetry: true
        };
      }

      // Profile is complete, check onboarding status
      // For now, we'll use a simple check - in the future this could be enhanced
      // with actual onboarding completion tracking
      const hasCompletedOnboarding = this.hasCompletedOnboarding(user);
      
      if (!hasCompletedOnboarding) {
        return {
          screen: 'Onboarding',
          params: { user },
          canRetry: true
        };
      }

      // All checks passed, go to dashboard
      return {
        screen: 'Dashboard',
        params: { user },
        canRetry: false
      };

    } catch (error) {
      console.error('NavigationController error:', error);
      return {
        screen: 'Error',
        params: { 
          message: 'Navigation error occurred',
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        canRetry: true
      };
    }
  }

  static async handleNavigationError(
    error: Error,
    navigationState: NavigationState,
    onRetry: () => Promise<void>
  ): Promise<NavigationState> {
    const newState: NavigationState = {
      ...navigationState,
      retryCount: navigationState.retryCount + 1,
      lastError: error.message
    };

    // If we haven't exceeded max retries, attempt retry with exponential backoff
    if (newState.retryCount <= this.MAX_RETRY_COUNT) {
      const delay = this.RETRY_DELAY_BASE * Math.pow(2, newState.retryCount - 1);
      
      console.log(`Navigation retry ${newState.retryCount}/${this.MAX_RETRY_COUNT} in ${delay}ms`);
      
      setTimeout(async () => {
        try {
          await onRetry();
        } catch (retryError) {
          console.error('Navigation retry failed:', retryError);
        }
      }, delay);
    }

    return newState;
  }

  static createInitialNavigationState(currentScreen: string): NavigationState {
    return {
      currentScreen,
      retryCount: 0,
      timestamp: Date.now()
    };
  }

  static updateNavigationState(
    currentState: NavigationState,
    newScreen: string
  ): NavigationState {
    return {
      currentScreen: newScreen,
      previousScreen: currentState.currentScreen,
      retryCount: 0, // Reset retry count on successful navigation
      lastError: undefined,
      timestamp: Date.now()
    };
  }

  private static hasCompletedOnboarding(user: User): boolean {
    // For now, we'll assume onboarding is needed for all users
    // This can be enhanced later with actual onboarding completion tracking
    // For example, checking a user property like `onboardingCompleted`
    return false;
  }

  static getManualNavigationOptions(user: User | null): Array<{
    label: string;
    screen: string;
    description: string;
  }> {
    const options = [];

    if (user && !user.profileCompleted) {
      options.push({
        label: 'Complete Profile',
        screen: 'ProfileCompletion',
        description: 'Fill out your profile information'
      });
    }

    if (user && user.profileCompleted) {
      options.push({
        label: 'View Onboarding',
        screen: 'Onboarding',
        description: 'Learn about app features'
      });
      
      options.push({
        label: 'Go to Dashboard',
        screen: 'Dashboard',
        description: 'Access main app features'
      });
    }

    return options;
  }
}