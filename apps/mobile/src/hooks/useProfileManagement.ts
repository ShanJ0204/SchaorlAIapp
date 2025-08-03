import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { 
  UPDATE_PROFILE, 
  GET_PROFILE_STATUS, 
  ADD_ACADEMIC, 
  ADD_EXTRACURRICULAR,
  GET_USER_NAVIGATION_STATE 
} from '../graphql/profile';
import { ProfileData, AcademicData, ExtracurricularData } from '../types/profile';

export const useProfileManagement = () => {
  const [retryCount, setRetryCount] = useState(0);
  const MAX_RETRIES = 3;
  const RETRY_DELAY_BASE = 1000;

  const { data: profileData, loading: profileLoading, refetch: refetchProfile } = useQuery(
    GET_PROFILE_STATUS,
    {
      errorPolicy: 'all',
      fetchPolicy: 'cache-and-network'
    }
  );

  const { data: navigationData, refetch: refetchNavigation } = useQuery(
    GET_USER_NAVIGATION_STATE,
    {
      errorPolicy: 'all',
      fetchPolicy: 'cache-first'
    }
  );

  const [updateProfile, { loading: updateLoading, error: updateError }] = useMutation(
    UPDATE_PROFILE,
    {
      onCompleted: () => {
        setRetryCount(0);
        refetchProfile();
        refetchNavigation();
      },
      onError: (error) => {
        console.error('Profile update error:', error);
        handleRetry(() => updateProfile);
      }
    }
  );

  const [addAcademic, { loading: academicLoading, error: academicError }] = useMutation(
    ADD_ACADEMIC,
    {
      onCompleted: () => {
        setRetryCount(0);
        refetchProfile();
        refetchNavigation();
      },
      onError: (error) => {
        console.error('Academic add error:', error);
        handleRetry(() => addAcademic);
      }
    }
  );

  const [addExtracurricular, { loading: extraLoading, error: extraError }] = useMutation(
    ADD_EXTRACURRICULAR,
    {
      onCompleted: () => {
        setRetryCount(0);
        refetchProfile();
        refetchNavigation();
      },
      onError: (error) => {
        console.error('Extracurricular add error:', error);
        handleRetry(() => addExtracurricular);
      }
    }
  );

  const handleRetry = async (operation: () => any) => {
    if (retryCount < MAX_RETRIES) {
      const delay = RETRY_DELAY_BASE * Math.pow(2, retryCount);
      setRetryCount(prev => prev + 1);
      
      setTimeout(() => {
        try {
          operation();
        } catch (error) {
          console.error('Retry failed:', error);
        }
      }, delay);
    }
  };

  const updateProfileData = async (profileData: ProfileData) => {
    try {
      const result = await updateProfile({
        variables: {
          input: profileData
        }
      });
      return result.data?.updateProfile;
    } catch (error) {
      console.error('Update profile failed:', error);
      throw error;
    }
  };

  const addAcademicRecord = async (academicData: AcademicData) => {
    try {
      const result = await addAcademic({
        variables: {
          input: academicData
        }
      });
      return result.data?.addAcademic;
    } catch (error) {
      console.error('Add academic failed:', error);
      throw error;
    }
  };

  const addExtracurricularRecord = async (extraData: ExtracurricularData) => {
    try {
      const result = await addExtracurricular({
        variables: {
          input: extraData
        }
      });
      return result.data?.addExtracurricular;
    } catch (error) {
      console.error('Add extracurricular failed:', error);
      throw error;
    }
  };

  const isLoading = profileLoading || updateLoading || academicLoading || extraLoading;
  const hasError = updateError || academicError || extraError;

  return {
    // Data
    profile: profileData?.me,
    navigationState: navigationData?.me,
    
    // Loading states
    isLoading,
    profileLoading,
    
    // Error states
    hasError,
    updateError,
    academicError,
    extraError,
    
    // Actions
    updateProfileData,
    addAcademicRecord,
    addExtracurricularRecord,
    refetchProfile,
    refetchNavigation,
    
    // Retry info
    retryCount,
    canRetry: retryCount < MAX_RETRIES
  };
};