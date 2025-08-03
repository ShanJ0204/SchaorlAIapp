import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useProfileManagement } from '../../hooks/useProfileManagement';
import { ProfileData, AcademicData, ExtracurricularData, EducationLevel } from '../../types/profile';

interface ProfileCompletionScreenProps {
  navigation: any;
}

export function ProfileCompletionScreen({ navigation }: ProfileCompletionScreenProps) {
  const { user } = useAuth();
  const { 
    profile, 
    updateProfileData, 
    addAcademicRecord, 
    addExtracurricularRecord,
    isLoading,
    hasError,
    updateError 
  } = useProfileManagement();

  const [currentStep, setCurrentStep] = useState(0);
  const [profileData, setProfileData] = useState<ProfileData>({
    fullName: user?.fullName || '',
    dateOfBirth: '',
    gender: '',
    familyIncome: undefined,
    city: '',
    state: '',
    country: 'India',
    phone: '',
  });

  const [academics, setAcademics] = useState<AcademicData[]>([{
    level: EducationLevel.HIGH_SCHOOL,
    boardUniversity: '',
    fieldOfStudy: '',
    gpa: undefined,
    standardizedScores: '',
    yearOfPassing: undefined,
  }]);

  const [extracurriculars, setExtracurriculars] = useState<ExtracurricularData[]>([{
    category: '',
    description: '',
    awards: '',
  }]);

  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const steps = [
    { title: 'Personal Info', icon: 'person' },
    { title: 'Academic Info', icon: 'school' },
    { title: 'Activities', icon: 'trophy' },
    { title: 'Review', icon: 'checkmark-circle' },
  ];

  useEffect(() => {
    if (profile) {
      setProfileData({
        fullName: profile.fullName || '',
        dateOfBirth: profile.dateOfBirth || '',
        gender: profile.gender || '',
        familyIncome: profile.familyIncome,
        city: profile.city || '',
        state: profile.state || '',
        country: profile.country || 'India',
        phone: profile.phone || '',
      });

      if (profile.academics && profile.academics.length > 0) {
        setAcademics(profile.academics);
      }

      if (profile.extracurriculars && profile.extracurriculars.length > 0) {
        setExtracurriculars(profile.extracurriculars);
      }
    }
  }, [profile]);

  const validateCurrentStep = (): boolean => {
    const errors: string[] = [];

    switch (currentStep) {
      case 0: // Personal Info
        if (!profileData.fullName?.trim()) errors.push('Full name is required');
        if (!profileData.dateOfBirth) errors.push('Date of birth is required');
        if (!profileData.city?.trim()) errors.push('City is required');
        if (!profileData.state?.trim()) errors.push('State is required');
        break;
      
      case 1: // Academic Info
        if (academics.length === 0) {
          errors.push('At least one academic record is required');
        } else {
          academics.forEach((academic, index) => {
            if (!academic.level) errors.push(`Academic record ${index + 1}: Education level is required`);
            if (!academic.boardUniversity?.trim()) errors.push(`Academic record ${index + 1}: Board/University is required`);
          });
        }
        break;
      
      case 2: // Activities (optional)
        // No validation required for extracurriculars as they're optional
        break;
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    } else {
      Alert.alert('Validation Error', 'Please fill in all required fields');
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) {
      Alert.alert('Validation Error', 'Please review and fix all errors');
      return;
    }

    try {
      // Update basic profile data
      await updateProfileData(profileData);

      // Add academic records
      for (const academic of academics) {
        if (academic.level && academic.boardUniversity) {
          await addAcademicRecord(academic);
        }
      }

      // Add extracurricular records (if any)
      for (const extra of extracurriculars) {
        if (extra.category && extra.description) {
          await addExtracurricularRecord(extra);
        }
      }

      Alert.alert(
        'Success!', 
        'Your profile has been completed successfully.',
        [{ text: 'Continue', onPress: () => navigation.replace('Onboarding') }]
      );

    } catch (error) {
      console.error('Profile completion error:', error);
      Alert.alert(
        'Error',
        'Failed to save your profile. Please try again.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retry', onPress: handleSubmit }
        ]
      );
    }
  };

  const addNewAcademicRecord = () => {
    setAcademics([...academics, {
      level: EducationLevel.HIGH_SCHOOL,
      boardUniversity: '',
      fieldOfStudy: '',
      gpa: undefined,
      standardizedScores: '',
      yearOfPassing: undefined,
    }]);
  };

  const removeAcademicRecord = (index: number) => {
    if (academics.length > 1) {
      setAcademics(academics.filter((_, i) => i !== index));
    }
  };

  const updateAcademicRecord = (index: number, field: keyof AcademicData, value: any) => {
    const updated = [...academics];
    updated[index] = { ...updated[index], [field]: value };
    setAcademics(updated);
  };

  const addNewExtracurricularRecord = () => {
    setExtracurriculars([...extracurriculars, {
      category: '',
      description: '',
      awards: '',
    }]);
  };

  const removeExtracurricularRecord = (index: number) => {
    setExtracurriculars(extracurriculars.filter((_, i) => i !== index));
  };

  const updateExtracurricularRecord = (index: number, field: keyof ExtracurricularData, value: any) => {
    const updated = [...extracurriculars];
    updated[index] = { ...updated[index], [field]: value };
    setExtracurriculars(updated);
  };

  const renderPersonalInfoStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Personal Information</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Full Name *"
        value={profileData.fullName}
        onChangeText={(text) => setProfileData({ ...profileData, fullName: text })}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Date of Birth (YYYY-MM-DD) *"
        value={profileData.dateOfBirth}
        onChangeText={(text) => setProfileData({ ...profileData, dateOfBirth: text })}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Gender"
        value={profileData.gender}
        onChangeText={(text) => setProfileData({ ...profileData, gender: text })}
      />
      
      <TextInput
        style={styles.input}
        placeholder="City *"
        value={profileData.city}
        onChangeText={(text) => setProfileData({ ...profileData, city: text })}
      />
      
      <TextInput
        style={styles.input}
        placeholder="State *"
        value={profileData.state}
        onChangeText={(text) => setProfileData({ ...profileData, state: text })}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={profileData.phone}
        onChangeText={(text) => setProfileData({ ...profileData, phone: text })}
        keyboardType="phone-pad"
      />
      
      <TextInput
        style={styles.input}
        placeholder="Family Income (Annual)"
        value={profileData.familyIncome?.toString() || ''}
        onChangeText={(text) => setProfileData({ ...profileData, familyIncome: parseInt(text) || undefined })}
        keyboardType="numeric"
      />
    </View>
  );

  const renderAcademicInfoStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Academic Information</Text>
      
      {academics.map((academic, index) => (
        <View key={index} style={styles.recordContainer}>
          <View style={styles.recordHeader}>
            <Text style={styles.recordTitle}>Academic Record {index + 1}</Text>
            {academics.length > 1 && (
              <TouchableOpacity onPress={() => removeAcademicRecord(index)}>
                <Ionicons name="trash" size={20} color="#dc2626" />
              </TouchableOpacity>
            )}
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="Education Level *"
            value={academic.level}
            onChangeText={(text) => updateAcademicRecord(index, 'level', text as EducationLevel)}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Board/University *"
            value={academic.boardUniversity}
            onChangeText={(text) => updateAcademicRecord(index, 'boardUniversity', text)}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Field of Study"
            value={academic.fieldOfStudy}
            onChangeText={(text) => updateAcademicRecord(index, 'fieldOfStudy', text)}
          />
          
          <TextInput
            style={styles.input}
            placeholder="GPA/Percentage"
            value={academic.gpa?.toString() || ''}
            onChangeText={(text) => updateAcademicRecord(index, 'gpa', parseFloat(text) || undefined)}
            keyboardType="numeric"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Year of Passing"
            value={academic.yearOfPassing?.toString() || ''}
            onChangeText={(text) => updateAcademicRecord(index, 'yearOfPassing', parseInt(text) || undefined)}
            keyboardType="numeric"
          />
        </View>
      ))}
      
      <TouchableOpacity style={styles.addButton} onPress={addNewAcademicRecord}>
        <Ionicons name="add" size={20} color="#2563eb" />
        <Text style={styles.addButtonText}>Add Academic Record</Text>
      </TouchableOpacity>
    </View>
  );

  const renderActivitiesStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Extracurricular Activities</Text>
      <Text style={styles.stepSubtitle}>Optional - Add activities that showcase your interests</Text>
      
      {extracurriculars.map((extra, index) => (
        <View key={index} style={styles.recordContainer}>
          <View style={styles.recordHeader}>
            <Text style={styles.recordTitle}>Activity {index + 1}</Text>
            <TouchableOpacity onPress={() => removeExtracurricularRecord(index)}>
              <Ionicons name="trash" size={20} color="#dc2626" />
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="Category (Sports, Arts, Volunteer, etc.)"
            value={extra.category}
            onChangeText={(text) => updateExtracurricularRecord(index, 'category', text)}
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description"
            value={extra.description}
            onChangeText={(text) => updateExtracurricularRecord(index, 'description', text)}
            multiline
            numberOfLines={3}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Awards/Recognition"
            value={extra.awards}
            onChangeText={(text) => updateExtracurricularRecord(index, 'awards', text)}
          />
        </View>
      ))}
      
      <TouchableOpacity style={styles.addButton} onPress={addNewExtracurricularRecord}>
        <Ionicons name="add" size={20} color="#2563eb" />
        <Text style={styles.addButtonText}>Add Activity</Text>
      </TouchableOpacity>
    </View>
  );

  const renderReviewStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Review Your Profile</Text>
      
      <View style={styles.reviewSection}>
        <Text style={styles.reviewSectionTitle}>Personal Information</Text>
        <Text>Name: {profileData.fullName}</Text>
        <Text>Date of Birth: {profileData.dateOfBirth}</Text>
        <Text>Location: {profileData.city}, {profileData.state}</Text>
      </View>
      
      <View style={styles.reviewSection}>
        <Text style={styles.reviewSectionTitle}>Academic Records</Text>
        {academics.map((academic, index) => (
          <Text key={index}>
            {academic.level} - {academic.boardUniversity}
          </Text>
        ))}
      </View>
      
      {extracurriculars.some(e => e.category) && (
        <View style={styles.reviewSection}>
          <Text style={styles.reviewSectionTitle}>Activities</Text>
          {extracurriculars.filter(e => e.category).map((extra, index) => (
            <Text key={index}>{extra.category}</Text>
          ))}
        </View>
      )}
    </View>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0: return renderPersonalInfoStep();
      case 1: return renderAcademicInfoStep();
      case 2: return renderActivitiesStep();
      case 3: return renderReviewStep();
      default: return renderPersonalInfoStep();
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        {steps.map((step, index) => (
          <View key={index} style={styles.progressStep}>
            <View style={[
              styles.progressCircle,
              index <= currentStep && styles.progressCircleActive
            ]}>
              <Ionicons 
                name={step.icon as any} 
                size={16} 
                color={index <= currentStep ? '#ffffff' : '#9ca3af'} 
              />
            </View>
            <Text style={[
              styles.progressLabel,
              index <= currentStep && styles.progressLabelActive
            ]}>
              {step.title}
            </Text>
          </View>
        ))}
      </View>

      {/* Error Display */}
      {validationErrors.length > 0 && (
        <View style={styles.errorContainer}>
          {validationErrors.map((error, index) => (
            <Text key={index} style={styles.errorText}>• {error}</Text>
          ))}
        </View>
      )}

      {/* Step Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderCurrentStep()}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        {currentStep > 0 && (
          <TouchableOpacity style={styles.secondaryButton} onPress={handlePrevious}>
            <Text style={styles.secondaryButtonText}>Previous</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={[styles.primaryButton, isLoading && styles.buttonDisabled]} 
          onPress={currentStep === steps.length - 1 ? handleSubmit : handleNext}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.primaryButtonText}>
              {currentStep === steps.length - 1 ? 'Complete Profile' : 'Next'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingTop: 60,
    backgroundColor: '#f9fafb',
  },
  progressStep: {
    alignItems: 'center',
    flex: 1,
  },
  progressCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  progressCircleActive: {
    backgroundColor: '#2563eb',
  },
  progressLabel: {
    fontSize: 10,
    color: '#9ca3af',
    textAlign: 'center',
  },
  progressLabelActive: {
    color: '#2563eb',
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    padding: 12,
    marginHorizontal: 20,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepContainer: {
    paddingVertical: 20,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1f2937',
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  recordContainer: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#2563eb',
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  addButtonText: {
    color: '#2563eb',
    marginLeft: 8,
    fontWeight: '600',
  },
  reviewSection: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  reviewSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#1f2937',
  },
  navigationContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});