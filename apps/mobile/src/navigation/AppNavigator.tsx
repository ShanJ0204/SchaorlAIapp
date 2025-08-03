import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { LoadingScreen } from '../screens/LoadingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { ProfileCompletionScreen } from '../screens/profile/ProfileCompletionScreen';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { ScholarshipsScreen } from '../screens/scholarships/ScholarshipsScreen';
import { ApplicationsScreen } from '../screens/applications/ApplicationsScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { NavigationController } from './NavigationController';
import { NavigationErrorScreen } from '../components/NavigationErrorScreen';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useErrorHandler } from '../hooks/useErrorHandler';
import { NavigationState } from '../types/navigation';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Simple test navigation component
function TestNavigationScreen() {
  const { login } = useAuth();

  const testUsers = [
    {
      id: 'test-1',
      email: 'incomplete@test.com',
      fullName: 'Test User (Incomplete Profile)',
      profileCompleted: false,
    },
    {
      id: 'test-2', 
      email: 'complete@test.com',
      fullName: 'Test User (Complete Profile)',
      profileCompleted: true,
      onboardingCompleted: false,
    },
    {
      id: 'test-3',
      email: 'onboarded@test.com', 
      fullName: 'Test User (Fully Onboarded)',
      profileCompleted: true,
      onboardingCompleted: true,
    }
  ];

  const handleTestLogin = async (user: any) => {
    try {
      await login('test-token', user);
    } catch (error) {
      console.error('Test login failed:', error);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#ffffff' }}>
      <Text style={{ fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
        Test Navigation Flow
      </Text>
      <Text style={{ fontSize: 16, textAlign: 'center', color: '#6b7280', marginBottom: 32 }}>
        Choose a test user to see different navigation states:
      </Text>

      {testUsers.map((user, index) => (
        <TouchableOpacity
          key={user.id}
          style={{
            backgroundColor: '#f9fafb',
            borderWidth: 1,
            borderColor: '#e5e7eb',
            borderRadius: 12,
            padding: 20,
            marginBottom: 16,
          }}
          onPress={() => handleTestLogin(user)}
        >
          <Text style={{ fontSize: 18, fontWeight: '600', color: '#1f2937', marginBottom: 4 }}>
            {user.fullName}
          </Text>
          <Text style={{ fontSize: 14, color: '#6b7280', marginBottom: 8 }}>
            {user.email}
          </Text>
          <Text style={{ fontSize: 14, color: '#2563eb', fontStyle: 'italic' }}>
            {user.profileCompleted 
              ? (user.onboardingCompleted ? 'Should go to Dashboard' : 'Should go to OnboardingScreen')
              : 'Should go to ProfileCompletionScreen'
            }
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TestNavigation" component={TestNavigationScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Scholarships') {
            iconName = focused ? 'school' : 'school-outline';
          } else if (route.name === 'Applications') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Scholarships" component={ScholarshipsScreen} />
      <Tab.Screen name="Applications" component={ApplicationsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function PostRegistrationNavigator() {
  const { user, markOnboardingComplete } = useAuth();
  const { handleError, showUserFeedback } = useErrorHandler();
  const [navigationState, setNavigationState] = useState<NavigationState>(
    NavigationController.createInitialNavigationState('Loading')
  );
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    determineInitialScreen();
  }, [user]);

  const determineInitialScreen = async () => {
    try {
      setIsNavigating(true);
      const decision = NavigationController.determineNextScreen(user, navigationState);
      
      setNavigationState(prev => 
        NavigationController.updateNavigationState(prev, decision.screen)
      );
    } catch (error) {
      handleError(error, 'Initial navigation determination');
    } finally {
      setIsNavigating(false);
    }
  };

  const handleNavigationError = async (error: Error) => {
    const newState = await NavigationController.handleNavigationError(
      error,
      navigationState,
      determineInitialScreen
    );
    setNavigationState(newState);
  };

  const handleManualNavigation = (screen: string) => {
    try {
      setNavigationState(prev => 
        NavigationController.updateNavigationState(prev, screen)
      );
      showUserFeedback('Navigation updated successfully', 'success');
    } catch (error) {
      handleError(error, 'Manual navigation');
    }
  };

  const handleOnboardingComplete = async () => {
    try {
      await markOnboardingComplete();
      setNavigationState(prev => 
        NavigationController.updateNavigationState(prev, 'Dashboard')
      );
      showUserFeedback('Welcome to the app!', 'success');
    } catch (error) {
      handleError(error, 'Onboarding completion');
    }
  };

  if (isNavigating) {
    return <LoadingSpinner message="Determining next step..." />;
  }

  // Handle navigation errors
  if (navigationState.lastError && navigationState.retryCount > 0) {
    return (
      <NavigationErrorScreen
        error={navigationState.lastError}
        onRetry={determineInitialScreen}
        onManualNavigation={handleManualNavigation}
        retryCount={navigationState.retryCount}
      />
    );
  }

  // Render appropriate screen based on navigation state
  switch (navigationState.currentScreen) {
    case 'ProfileCompletion':
      return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="ProfileCompletion" component={ProfileCompletionScreen} />
        </Stack.Navigator>
      );
    
    case 'Onboarding':
      return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen 
            name="Onboarding" 
            component={OnboardingScreen}
            initialParams={{ onComplete: handleOnboardingComplete }}
          />
        </Stack.Navigator>
      );
    
    case 'Dashboard':
      return <MainTabs />;
    
    case 'Error':
      return (
        <NavigationErrorScreen
          error={navigationState.lastError || 'Unknown navigation error'}
          onRetry={determineInitialScreen}
          onManualNavigation={handleManualNavigation}
          retryCount={navigationState.retryCount}
        />
      );
    
    default:
      return <LoadingSpinner message="Loading..." />;
  }
}

export function AppNavigator() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <AuthStack />;
  }

  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        console.error('AppNavigator Error:', error, errorInfo);
      }}
    >
      <PostRegistrationNavigator />
    </ErrorBoundary>
  );
}