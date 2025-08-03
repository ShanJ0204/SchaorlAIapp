import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function ScholarshipsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Scholarships</Text>
      <Text style={styles.subtitle}>Browse available scholarships</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
});