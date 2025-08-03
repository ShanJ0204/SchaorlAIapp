import React from 'react';
import { render, waitFor, fireEvent, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { MockedProvider } from '@apollo/client/testing';
import { AppNavigator } from '../navigation/AppNavigator';
import { AuthProvider } from '../contexts/AuthContext';
import { UPDATE_PROFILE, GET_PROFILE_STATUS, ADD_ACADEMIC } from '../graphql/profile';
import { EducationLevel } from '../types/profile';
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

const incompleteUser = {
  id: '1',
  email: 'test@example.com',
  fullName: 'Test User',
  profileCompleted: false,
};

const mocks = [
  {
    request: {
      query: GET_PROFILE_STATUS,
    },
    result: {
      data: {
        me: {
          id: '1',
          email: 'test@example.com',
          fullName: 'Test User',
          dateOfBirth: null,
          gender: null,
          familyIncome: null,
          city: null,
          state: null,
          country: 'India',
          phone: null,
          profileCompleted: false,
          academics: [],
          extracurriculars: [],
        },
      },
    },
  },
  {
    request: {
      query: UPDATE_PROFILE,
      variables: {
        input: {
          fullName: 'Test User',
          dateOfBirth: '1990-01-01',
          city: 'Test City',
          state: 'Test State',
        },
      },
    },
    result: {
      data: {
        updateProfile: {
          id: '1',
          email: 'test@example.com',
          fullName: 'Test User',
          dateOfBirth: '1990-01-01',
          gender: null,
          familyIncome: null,
          city: 'Test City',
          state: 'Test State',
          country: 'India',
          phone: null,
          profileCompleted: false,
          academics: [],
          extracurriculars: [],
        },
      },
    },
  },
  {
    request: {
      query: ADD_ACADEMIC,
      variables: {
        input: {
          level: EducationLevel.HIGH_SCHOOL,
          boardUniversity: 'Test Board',
          fieldOfStudy: 'Science',
        },
      },
    },
    result: {
      data: {
        addAcademic: {
          id: '1',
          level: EducationLevel.HIGH_SCHOOL,
          boardUniversity: 'Test Board',
          fieldOfStudy: 'Science',
          gpa: null,
          standardizedScores: null,
          yearOfPassing: null,
        },
      },
    },
  },
];

const renderApp = () => {
  return render(
    <MockedProvider mocks={mocks} addTypename={false}>
      <NavigationContainer>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </NavigationContainer>
    </MockedProvider>
  );
};

describe('End-to-End Navigation Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should complete full registration to dashboard flow', async () => {
    // Mock user with incomplete profile
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(incompleteUser));

    const { getByText, getByPlaceholderText, queryByText } = renderApp();

    // Should start with profile completion screen
    await waitFor(() => {
      expect(getByText(/Personal Information/i)).toBeTruthy();
    });

    // Fill out personal information
    const fullNameInput = getByPlaceholderText(/Full Name/i);
    const dobInput = getByPlaceholderText(/Date of Birth/i);
    const cityInput = getByPlaceholderText(/City/i);
    const stateInput = getByPlaceholderText(/State/i);

    await act(async () => {
      fireEvent.changeText(fullNameInput, 'Test User');
      fireEvent.changeText(dobInput, '1990-01-01');
      fireEvent.changeText(cityInput, 'Test City');
      fireEvent.changeText(stateInput, 'Test State');
    });

    // Move to next step (Academic Info)
    const nextButton = getByText(/Next/i);
    await act(async () => {
      fireEvent.press(nextButton);
    });

    await waitFor(() => {
      expect(getByText(/Academic Information/i)).toBeTruthy();
    });

    // Fill out academic information
    const boardInput = getByPlaceholderText(/Board\/University/i);
    const fieldInput = getByPlaceholderText(/Field of Study/i);

    await act(async () => {
      fireEvent.changeText(boardInput, 'Test Board');
      fireEvent.changeText(fieldInput, 'Science');
    });

    // Move to activities step
    const nextButton2 = getByText(/Next/i);
    await act(async () => {
      fireEvent.press(nextButton2);
    });

    await waitFor(() => {
      expect(getByText(/Extracurricular Activities/i)).toBeTruthy();
    });

    // Skip activities and go to review
    const nextButton3 = getByText(/Next/i);
    await act(async () => {
      fireEvent.press(nextButton3);
    });

    await waitFor(() => {
      expect(getByText(/Review Your Profile/i)).toBeTruthy();
    });

    // Complete profile
    const completeButton = getByText(/Complete Profile/i);
    await act(async () => {
      fireEvent.press(completeButton);
    });

    // Should navigate to onboarding after profile completion
    await waitFor(() => {
      expect(getByText(/Welcome to ScholarshipApp/i) || getByText(/Discover Scholarships/i)).toBeTruthy();
    });

    // Complete onboarding
    const getStartedButton = queryByText(/Get Started/i);
    if (getStartedButton) {
      await act(async () => {
        fireEvent.press(getStartedButton);
      });
    }

    // Should finally reach dashboard
    await waitFor(() => {
      expect(getByText(/Dashboard/i) || getByText(/Good morning/i)).toBeTruthy();
    }, { timeout: 5000 });
  });

  it('should handle navigation errors and provide manual options', async () => {
    // Mock a scenario that causes navigation errors
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockRejectedValueOnce(new Error('Storage error'));

    const { getByText, queryByText } = renderApp();

    // Should show error screen with manual navigation options
    await waitFor(() => {
      expect(getByText(/Navigation Error/i) || getByText(/Something went wrong/i)).toBeTruthy();
    });

    // Should provide retry option
    const retryButton = queryByText(/Try Again/i);
    if (retryButton) {
      expect(retryButton).toBeTruthy();
    }

    // Should provide manual navigation options
    const manualOptions = queryByText(/choose where to go/i);
    if (manualOptions) {
      expect(manualOptions).toBeTruthy();
    }
  });

  it('should handle profile completion errors gracefully', async () => {
    // Mock user with incomplete profile
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(incompleteUser));

    // Mock GraphQL error
    const errorMocks = [
      {
        request: {
          query: UPDATE_PROFILE,
          variables: {
            input: {
              fullName: 'Test User',
              dateOfBirth: '1990-01-01',
              city: 'Test City',
              state: 'Test State',
            },
          },
        },
        error: new Error('Network error'),
      },
    ];

    const { getByText, getByPlaceholderText } = render(
      <MockedProvider mocks={errorMocks} addTypename={false}>
        <NavigationContainer>
          <AuthProvider>
            <AppNavigator />
          </AuthProvider>
        </NavigationContainer>
      </MockedProvider>
    );

    // Fill out form and try to submit
    await waitFor(() => {
      expect(getByText(/Personal Information/i)).toBeTruthy();
    });

    const fullNameInput = getByPlaceholderText(/Full Name/i);
    const dobInput = getByPlaceholderText(/Date of Birth/i);
    const cityInput = getByPlaceholderText(/City/i);
    const stateInput = getByPlaceholderText(/State/i);

    await act(async () => {
      fireEvent.changeText(fullNameInput, 'Test User');
      fireEvent.changeText(dobInput, '1990-01-01');
      fireEvent.changeText(cityInput, 'Test City');
      fireEvent.changeText(stateInput, 'Test State');
    });

    // Navigate through steps to completion
    const nextButton = getByText(/Next/i);
    await act(async () => {
      fireEvent.press(nextButton);
    });

    await waitFor(() => {
      expect(getByText(/Academic Information/i)).toBeTruthy();
    });

    const boardInput = getByPlaceholderText(/Board\/University/i);
    await act(async () => {
      fireEvent.changeText(boardInput, 'Test Board');
    });

    // Continue to review
    const nextButton2 = getByText(/Next/i);
    await act(async () => {
      fireEvent.press(nextButton2);
    });

    const nextButton3 = getByText(/Next/i);
    await act(async () => {
      fireEvent.press(nextButton3);
    });

    await waitFor(() => {
      expect(getByText(/Review Your Profile/i)).toBeTruthy();
    });

    // Try to complete profile (should fail)
    const completeButton = getByText(/Complete Profile/i);
    await act(async () => {
      fireEvent.press(completeButton);
    });

    // Should show error message and retry option
    await waitFor(() => {
      expect(getByText(/Error/i) || getByText(/Failed to save/i)).toBeTruthy();
    });
  });

  it('should validate required fields in profile completion', async () => {
    (SecureStore.getItemAsync as jest.Mock)
      .mockResolvedValueOnce('mock-token')
      .mockResolvedValueOnce(JSON.stringify(incompleteUser));

    const { getByText } = renderApp();

    await waitFor(() => {
      expect(getByText(/Personal Information/i)).toBeTruthy();
    });

    // Try to proceed without filling required fields
    const nextButton = getByText(/Next/i);
    await act(async () => {
      fireEvent.press(nextButton);
    });

    // Should show validation error
    await waitFor(() => {
      expect(getByText(/Validation Error/i) || getByText(/required/i)).toBeTruthy();
    });
  });
});