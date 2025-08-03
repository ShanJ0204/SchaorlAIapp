export interface ProfileData {
  fullName?: string;
  dateOfBirth?: string;
  gender?: string;
  familyIncome?: number;
  city?: string;
  state?: string;
  country?: string;
  phone?: string;
}

export interface AcademicData {
  level: EducationLevel;
  boardUniversity?: string;
  fieldOfStudy?: string;
  gpa?: number;
  standardizedScores?: string;
  yearOfPassing?: number;
}

export interface ExtracurricularData {
  category?: string;
  description?: string;
  awards?: string;
}

export enum EducationLevel {
  HIGH_SCHOOL = 'HIGH_SCHOOL',
  UNDERGRADUATE = 'UNDERGRADUATE',
  GRADUATE = 'GRADUATE',
  POSTGRADUATE = 'POSTGRADUATE'
}

export interface ProfileFormData extends ProfileData {
  academics: AcademicData[];
  extracurriculars: ExtracurricularData[];
}

export interface ProfileValidationError {
  field: string;
  message: string;
}

export interface ProfileFormState {
  data: ProfileFormData;
  errors: ProfileValidationError[];
  isLoading: boolean;
  isValid: boolean;
}

export interface ProfileCompletionStatus {
  hasBasicInfo: boolean;
  hasAcademicInfo: boolean;
  hasContactInfo: boolean;
  overallComplete: boolean;
  missingFields: string[];
}