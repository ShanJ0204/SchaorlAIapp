import { gql } from '@apollo/client';

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      id
      email
      fullName
      dateOfBirth
      gender
      familyIncome
      city
      state
      country
      phone
      profileCompleted
      academics {
        id
        level
        boardUniversity
        fieldOfStudy
        gpa
        standardizedScores
        yearOfPassing
      }
      extracurriculars {
        id
        category
        description
        awards
      }
    }
  }
`;

export const GET_PROFILE_STATUS = gql`
  query GetProfileStatus {
    me {
      id
      email
      fullName
      dateOfBirth
      gender
      familyIncome
      city
      state
      country
      phone
      profileCompleted
      academics {
        id
        level
        boardUniversity
        fieldOfStudy
        gpa
        standardizedScores
        yearOfPassing
      }
      extracurriculars {
        id
        category
        description
        awards
      }
    }
  }
`;

export const ADD_ACADEMIC = gql`
  mutation AddAcademic($input: AddAcademicInput!) {
    addAcademic(input: $input) {
      id
      level
      boardUniversity
      fieldOfStudy
      gpa
      standardizedScores
      yearOfPassing
    }
  }
`;

export const ADD_EXTRACURRICULAR = gql`
  mutation AddExtracurricular($input: AddExtracurricularInput!) {
    addExtracurricular(input: $input) {
      id
      category
      description
      awards
    }
  }
`;

// For future enhancement - onboarding completion tracking
export const MARK_ONBOARDING_COMPLETE = gql`
  mutation MarkOnboardingComplete {
    updateProfile(input: { onboardingCompleted: true }) {
      id
      profileCompleted
    }
  }
`;

export const GET_USER_NAVIGATION_STATE = gql`
  query GetUserNavigationState {
    me {
      id
      email
      fullName
      profileCompleted
      academics {
        id
      }
      extracurriculars {
        id
      }
    }
  }
`;