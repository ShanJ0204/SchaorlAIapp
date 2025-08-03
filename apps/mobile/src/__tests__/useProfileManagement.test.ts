import { renderHook, act } from '@testing-library/react-hooks';
import { MockedProvider } from '@apollo/client/testing';
import { useProfileManagement } from '../hooks/useProfileManagement';
import { UPDATE_PROFILE, GET_PROFILE_STATUS } from '../graphql/profile';
import { EducationLevel } from '../types/profile';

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
          fullName: 'Updated Name',
          city: 'Test City',
        },
      },
    },
    result: {
      data: {
        updateProfile: {
          id: '1',
          email: 'test@example.com',
          fullName: 'Updated Name',
          city: 'Test City',
          profileCompleted: true,
          academics: [],
          extracurriculars: [],
        },
      },
    },
  },
];

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MockedProvider mocks={mocks} addTypename={false}>
    {children}
  </MockedProvider>
);

describe('useProfileManagement', () => {
  it('should load profile data on mount', async () => {
    const { result, waitForNextUpdate } = renderHook(() => useProfileManagement(), {
      wrapper,
    });

    expect(result.current.profileLoading).toBe(true);
    
    await waitForNextUpdate();
    
    expect(result.current.profile).toBeDefined();
    expect(result.current.profile.email).toBe('test@example.com');
    expect(result.current.profileLoading).toBe(false);
  });

  it('should update profile data', async () => {
    const { result, waitForNextUpdate } = renderHook(() => useProfileManagement(), {
      wrapper,
    });

    await waitForNextUpdate(); // Wait for initial load

    await act(async () => {
      await result.current.updateProfileData({
        fullName: 'Updated Name',
        city: 'Test City',
      });
    });

    expect(result.current.isLoading).toBe(false);
    // The mock should have been called and completed successfully
  });

  it('should handle errors with retry logic', async () => {
    const errorMocks = [
      {
        request: {
          query: UPDATE_PROFILE,
          variables: {
            input: { fullName: 'Error Test' },
          },
        },
        error: new Error('Network error'),
      },
    ];

    const errorWrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={errorMocks} addTypename={false}>
        {children}
      </MockedProvider>
    );

    const { result } = renderHook(() => useProfileManagement(), {
      wrapper: errorWrapper,
    });

    await act(async () => {
      try {
        await result.current.updateProfileData({ fullName: 'Error Test' });
      } catch (error) {
        // Expected to throw
      }
    });

    expect(result.current.hasError).toBe(true);
    expect(result.current.canRetry).toBe(true);
  });

  it('should add academic record', async () => {
    const academicMocks = [
      ...mocks,
      {
        request: {
          query: require('../graphql/profile').ADD_ACADEMIC,
          variables: {
            input: {
              level: EducationLevel.HIGH_SCHOOL,
              boardUniversity: 'Test Board',
            },
          },
        },
        result: {
          data: {
            addAcademic: {
              id: '1',
              level: EducationLevel.HIGH_SCHOOL,
              boardUniversity: 'Test Board',
            },
          },
        },
      },
    ];

    const academicWrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={academicMocks} addTypename={false}>
        {children}
      </MockedProvider>
    );

    const { result, waitForNextUpdate } = renderHook(() => useProfileManagement(), {
      wrapper: academicWrapper,
    });

    await waitForNextUpdate(); // Wait for initial load

    await act(async () => {
      await result.current.addAcademicRecord({
        level: EducationLevel.HIGH_SCHOOL,
        boardUniversity: 'Test Board',
      });
    });

    expect(result.current.isLoading).toBe(false);
  });
});