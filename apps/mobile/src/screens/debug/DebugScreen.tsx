import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { TestHelpers } from '../../utils/testHelpers';
import { useAuth } from '../../contexts/AuthContext';

export function DebugScreen() {
  const { user, logout } = useAuth();

  const handleCreateIncompleteUser = async () => {
    await TestHelpers.clearUserData();
    await TestHelpers.createIncompleteProfileUser();
    // Restart app or refresh auth state
  };

  const handleCreateCompleteUser = async () => {
    await TestHelpers.clearUserData();
    await TestHelpers.createCompleteProfileUser();
  };

  const handleCreateOnboardedUser = async () => {
    await TestHelpers.clearUserData();
    await TestHelpers.createFullyOnboardedUser();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Debug Navigation Testing</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current User State</Text>
        <Text>Email: {user?.email || 'Not logged in'}</Text>
        <Text>Profile Complete: {user?.profileCompleted ? 'Yes' : 'No'}</Text>
        <Text>Onboarding Complete: {user?.onboardingCompleted ? 'Yes' : 'No'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Test User States</Text>
        
        <TouchableOpacity style={styles.button} onPress={handleCreateIncompleteUser}>
          <Text style={styles.buttonText}>Test: Incomplete Profile</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={handleCreateCompleteUser}>
          <Text style={styles.buttonText}>Test: Complete Profile, No Onboarding</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={handleCreateOnboardedUser}>
          <Text style={styles.buttonText}>Test: Fully Onboarded</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={logout}>
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Navigation Debug</Text>
        <TouchableOpacity 
          style={styles.button} 
          onPress={TestHelpers.logNavigationState}
        >
          <Text style={styles.buttonText}>Log Navigation State</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 40,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#1f2937',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  logoutButton: {
    backgroundColor: '#dc2626',
  },
  buttonText: {
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: '600',
  },
});