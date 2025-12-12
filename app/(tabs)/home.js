import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    calculateTripSettlement,
    getAllTrips,
    getPersonalExpenses,
    getUser,
} from '../../db';

const { width } = Dimensions.get('window');

import { useRouter } from 'expo-router';

export default function HomeScreen(props) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [thisMonthSpent, setThisMonthSpent] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalOwes, setTotalOwes] = useState(0);
  const [tripCount, setTripCount] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const loadDashboardData = async () => {
    try {
      const userData = await getUser();
      setUser(userData);

      // Get this month's expenses
      const now = new Date();
      const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const expenses = await getPersonalExpenses(monthStr);
      const monthTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      setThisMonthSpent(monthTotal);

      // Get trips summary
      const trips = await getAllTrips();
      setTripCount(trips.length);

      let totalPaidAmount = 0;
      let totalOwesAmount = 0;

      for (const trip of trips) {
        const settlement = await calculateTripSettlement(trip.id);
        settlement.forEach(member => {
          if (member.balance > 0) {
            totalPaidAmount += member.balance;
          } else if (member.balance < 0) {
            totalOwesAmount += Math.abs(member.balance);
          }
        });
      }

      setTotalPaid(totalPaidAmount);
      setTotalOwes(totalOwesAmount);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>Welcome back!</Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.statCard1]}>
            <Text style={styles.statLabel}>This Month</Text>
            <Text style={styles.statValue}>₹{thisMonthSpent.toFixed(0)}</Text>
            <Text style={styles.statSubtext}>Personal expenses</Text>
          </View>

          <View style={[styles.statCard, styles.statCard2]}>
            <Text style={styles.statLabel}>You Paid</Text>
            <Text style={styles.statValue}>₹{totalPaid.toFixed(0)}</Text>
            <Text style={styles.statSubtext}>In trips</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.statCard3]}>
            <Text style={styles.statLabel}>You Owe</Text>
            <Text style={styles.statValue}>₹{totalOwes.toFixed(0)}</Text>
            <Text style={styles.statSubtext}>To settle</Text>
          </View>

          <View style={[styles.statCard, styles.statCard4]}>
            <Text style={styles.statLabel}>Trips</Text>
            <Text style={styles.statValue}>{tripCount}</Text>
            <Text style={styles.statSubtext}>Active groups</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/expenses')}
          >
            <Text style={styles.actionButtonText}>➕ Add Personal Expense</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/trips')}
          >
            <Text style={styles.actionButtonText}>➕ Create Trip</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/reports')}
          >
            <Text style={styles.actionButtonText}>📊 View Reports</Text>
          </TouchableOpacity>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>About This App</Text>
          <Text style={styles.infoText}>
            Track personal expenses by category and split bills fairly with friends on trips.
            All data is stored locally on your phone.
          </Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 110,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statCard1: {
    backgroundColor: '#E3F2FD',
  },
  statCard2: {
    backgroundColor: '#F3E5F5',
  },
  statCard3: {
    backgroundColor: '#FCE4EC',
  },
  statCard4: {
    backgroundColor: '#E8F5E9',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  statSubtext: {
    fontSize: 11,
    color: '#999',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  actionButton: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  infoCard: {
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1976D2',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#1565C0',
    lineHeight: 20,
  },
});
