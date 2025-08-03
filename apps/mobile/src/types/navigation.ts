export interface NavigationState {
  currentScreen: string;
  previousScreen?: string;
  retryCount: number;
  lastError?: string;
  timestamp: number;
}

export interface NavigationDecision {
  screen: 'ProfileCompletion' | 'Onboarding' | 'Dashboard' | 'Error';
  params?: any;
  canRetry: boolean;
}

export interface NavigationError {
  message: string;
  code?: string;
  retryable: boolean;
  timestamp: number;
}

export interface ManualNavigationOption {
  label: string;
  screen: string;
  description: string;
  icon?: string;
}

export interface NavigationContext {
  user: any;
  navigationState: NavigationState;
  onNavigate: (screen: string, params?: any) => void;
  onError: (error: NavigationError) => void;
  onRetry: () => Promise<void>;
}

export type NavigationScreen = 
  | 'Login'
  | 'Register' 
  | 'ProfileCompletion'
  | 'Onboarding'
  | 'Dashboard'
  | 'Error'
  | 'Loading';

export interface ScreenTransition {
  from: NavigationScreen;
  to: NavigationScreen;
  timestamp: number;
  success: boolean;
  error?: string;
}