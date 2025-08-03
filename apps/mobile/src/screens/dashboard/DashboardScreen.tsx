import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useQuery, gql } from '@apollo/client';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

const DASHBOARD_QUERY = gql`
  query Dashboard {
    me {
      id
      fullName
      profileCompleted
    }
    upcomingDeadlines(days: 7) {
      id
      title
      applicationEnd
      amount
      currency
    }
    applicationStats {
      total
      submitted
      accepted
      rejected
    }
  }
`;

export function DashboardScreen() {
  const { user } = useAuth();
  const { data, loading, refetch } = useQuery(DASHBOARD_QUERY);

  const handleRefresh = () => {
    refetch();
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Good morning, {user?.fullName || 'Student'}! 👋
        </Text>
        <Text style={styles.subtitle}>
          Let's find your perfect scholarship match
        </Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="document-text" size={24} color="#2563eb" />
          <Text style={styles.statNumber}>
            {data?.applicationStats?.total || 0}
          </Text>
          <Text style={styles.statLabel}>Applications</Text>
        </View>
        
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={24} color="#059669" />
          <Text style={styles.statNumber}>
            {data?.applicationStats?.accepted || 0}
          </Text>
          <Text style={styles.statLabel}>Accepted</Text>
        </View>
        
        <View style={styles.statCard}>
          <Ionicons name="time" size={24} color="#dc2626" />
          <Text style={styles.statNumber}>
            {data?.upcomingDeadlines?.length || 0}
          </Text>
          <Text style={styles.statLabel}>Deadlines</Text>
        </View>
      </View>

      {/* Upcoming Deadlines */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Deadlines</Text>
        {data?.upcomingDeadlines?.length > 0 ? (
          data.upcomingDeadlines.map((scholarship: any) => (
            <TouchableOpacity key={scholarship.id} style={styles.deadlineCard}>
              <View style={styles.deadlineContent}>
                <Text style={styles.deadlineTitle}>{scholarship.title}</Text>
                <Text style={styles.deadlineAmount}>
                  {scholarship.currency} {scholarship.amount?.toLocaleString()}
                </Text>
                <Text style={styles.deadlineDate}>
                  Due: {new Date(scholarship.applicationEnd).toLocaleDateString()}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color="#9ca3af" />
            <Text style={styles.emptyText}>No upcoming deadlines</Text>
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard}>
            <Ionicons name="search" size={24} color="#2563eb" />
            <Text style={styles.actionText}>Find Scholarships</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionCard}>
            <Ionicons name="person" size={24} color="#2563eb" />
            <Text style={styles.actionText}>Update Profile</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionCard}>
            <Ionicons name="document" size={24} color="#2563eb" />
            <Text style={styles.actionText}>My Applications</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionCard}>
            <Ionicons name="notifications" size={24} color="#2563eb" />
            <Text style={styles.actionText}>Notifications</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#ffffff',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  deadlineCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  deadlineContent: {
    flex: 1,
  },
  deadlineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  deadlineAmount: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '500',
    marginBottom: 2,
  },
  deadlineDate: {
    fontSize: 12,
    color: '#dc2626',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 8,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionText: {
    fontSize: 14,
    color: '#1f2937',
    marginTop: 8,
    textAlign: 'center',
  },
});