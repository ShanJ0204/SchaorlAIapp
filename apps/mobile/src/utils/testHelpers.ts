import * as SecureStore from 'expo-secure-store';

export const TestHelpers = {
  // Create test users with different states
  async createIncompleteProfileUser() {
    const user = {
      id: 'test-1',
      email: 'incomplete@test.com',
      fullName: 'Test User',
      profileCompleted: false,
    };
    
    await SecureStore.setItemAsync('authToken', 'test-token');
    await SecureStore.setItemAsync('userData', JSON.stringify(user));
    return user;
  },

  async createCompleteProfileUser() {
    const user = {
      id: 'test-2',
      email: 'complete@test.com',
      fullName: 'Complete User',
      profileCompleted: true,
      onboardingCompleted: false,
    };
    
    await SecureStore.setItemAsync('authToken', 'test-token');
    await SecureStore.setItemAsync('userData', JSON.stringify(user));
    return user;
  },

  async createFullyOnboardedUser() {
    const user = {
      id: 'test-3',
      email: 'onboarded@test.com',
      fullName: 'Onboarded User',
      profileCompleted: true,
      onboardingCompleted: true,
    };
    
    await SecureStore.setItemAsync('authToken', 'test-token');
    await SecureStore.setItemAsync('userData', JSON.stringify(user));
    return user;
  },

  async clearUserData() {
    await SecureStore.deleteItemAsync('authToken');
    await SecureStore.deleteItemAsync('userData');
  },

  // Navigation testing
  logNavigationState() {
    console.log('=== Navigation Debug Info ===');
    console.log('Current timestamp:', new Date().toISOString());
    // Add more debug info as needed
  }
};