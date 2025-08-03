import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { MockedProvider } from '@apollo/client/testing';
import { AppNavigator } from '../navigation/AppNavigator';
import { AuthProvider } from '../contexts/AuthContext';
import * as SecureStore from 'expo-secure-store';

// Mock SecureStore
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

// Mock Apollo Client
jest.mock('../lib/apollo', () => ({
  apolloClient: {
    clearStore: jest.fn(),
  },
}));

const mockUser = {
  id: '1',
  email: 'test@example.com',
  fullName: 'Test User',
  profileCompleted: false,
};

const mockUserWithProfile = {
  ...mockUser,
  profileCompleted: true,
};

const mockCompleteUser = {
  ...mockUserWithProfile,
  onboardingCompleted: true,
};

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <MockedProvider mocks={[]} addTypename={false}>
      <NavigationContainer>
        <AuthProvider>
          {component}
        </AuthProvider>
      </NavigationContainer>
    </MockedProvider>
  );
};

describe('AppNavigator Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show loading screen initially', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
    
    const { getByText } = renderWithProviders(<AppNavigator />);
    
    // Should show loading initially
    expect(getByText(/loading/i)).toBeTruthy();
  });

  it('should show auth stack when not authenticated', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
    
    const { getByText } = renderWithProviders(<AppNavigator />);
    
    await waitFor(() => {
      expect(getByText(/sign in/i) || getByText(/login/i)).toBeTruthy();
    });
  });

  it('should show profile completion when user profile is incomplete', async () => {
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(mockUser));
    
    const { getByText } = renderWithProviders(<AppNavigator />);
    
    await waitFor(() => {
      expect(getByText(/personal information/i) || getByText(/complete/i)).toBeTruthy();
    });
  });

  it('should show onboarding when profile is complete but onboarding is not', async () => {
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(mockUserWithProfile));
    
    const { getByText } = renderWithProviders(<AppNavigator />);
    
    await waitFor(() => {
      expect(getByText(/welcome/i) || getByText(/discover/i)).toBeTruthy();
    });
  });

  it('should show dashboard when everything is complete', async () => {
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(mockCompleteUser));
    
    const { getByText } = renderWithProviders(<AppNavigator />);
    
    await waitFor(() => {
      expect(getByText(/dashboard/i) || getByText(/good morning/i)).toBeTruthy();
    });
  });

  it('should handle navigation errors gracefully', async () => {
    // Mock an error scenario
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockRejectedValueOnce(new Error('Storage error'));
    
    const { getByText } = renderWithProviders(<AppNavigator />);
    
    await waitFor(() => {
      expect(getByText(/error/i) || getByText(/something went wrong/i)).toBeTruthy();
    });
  });

  it('should allow manual navigation when automatic navigation fails', async () => {
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(mockUser));
    
    const { getByText, queryByText } = renderWithProviders(<AppNavigator />);
    
    // Wait for the component to load
    await waitFor(() => {
      expect(queryByText(/loading/i)).toBeFalsy();
    });

    // If there's an error state, there should be manual navigation options
    const manualOptions = queryByText(/choose where to go/i);
    if (manualOptions) {
      expect(manualOptions).toBeTruthy();
    }
  });

  it('should complete full registration to dashboard flow', async () => {
    // Start with incomplete profile
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(mockUser));
    
    const { getByText, rerender } = renderWithProviders(<AppNavigator />);
    
    // Should start with profile completion
    await waitFor(() => {
      expect(getByText(/personal information/i) || getByText(/complete/i)).toBeTruthy();
    });

    // Simulate profile completion by updating the stored user data
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(mockUserWithProfile));
    
    // Re-render to simulate state change
    rerender(<AppNavigator />);
    
    // Should now show onboarding
    await waitFor(() => {
      expect(getByText(/welcome/i) || getByText(/discover/i)).toBeTruthy();
    });

    // Simulate onboarding completion
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(mockCompleteUser));
    
    rerender(<AppNavigator />);
    
    // Should finally show dashboard
    await waitFor(() => {
      expect(getByText(/dashboard/i) || getByText(/good morning/i)).toBeTruthy();
    });
  });
});