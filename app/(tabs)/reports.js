import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import {
    calculateTripSettlement,
    getAllTrips,
    getMonthlyExpenseSummary,
    getPersonalExpenses,
} from '../../db';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const { width } = Dimensions.get('window');

export default function ReportsScreen() {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [monthlyExpenses, setMonthlyExpenses] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [trips, setTrips] = useState([]);
  const [tripSettlements, setTripSettlements] = useState({});

  useFocusEffect(
    React.useCallback(() => {
      loadReports();
    }, [currentMonth])
  );

  const loadReports = async () => {
    try {
      // Load personal expenses
      const expenses = await getPersonalExpenses(currentMonth);
      setMonthlyExpenses(expenses);

      const summary = await getMonthlyExpenseSummary(currentMonth);
      setMonthlySummary(summary);

      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      setMonthlyTotal(total);

      // Load trip settlements
      const tripsData = await getAllTrips();
      setTrips(tripsData);

      const settlements = {};
      for (const trip of tripsData) {
        const settle = await calculateTripSettlement(trip.id);
        settlements[trip.id] = settle;
      }
      setTripSettlements(settlements);
    } catch (error) {
      console.error('Error loading reports:', error);
    }
  };

  const monthName = () => {
    const [year, month] = currentMonth.split('-');
    return `${MONTHS[parseInt(month) - 1]} ${year}`;
  };

  const previousMonth = () => {
    const [year, month] = currentMonth.split('-');
    let m = parseInt(month) - 1;
    let y = parseInt(year);
    if (m < 1) {
      m = 12;
      y--;
    }
    setCurrentMonth(`${y}-${String(m).padStart(2, '0')}`);
  };

  const nextMonth = () => {
    const [year, month] = currentMonth.split('-');
    let m = parseInt(month) + 1;
    let y = parseInt(year);
    if (m > 12) {
      m = 1;
      y++;
    }
    setCurrentMonth(`${y}-${String(m).padStart(2, '0')}`);
  };

  const calculateTotalSpentOnCategories = () => {
    return monthlySummary.reduce((sum, item) => sum + (item.total || 0), 0);
  };

  const BarChart = ({ data, maxValue }) => {
    if (data.length === 0) return null;

    return (
      <View style={styles.chartContainer}>
        {data.map((item, idx) => {
          const percentage = (item.total / maxValue) * 100;
          return (
            <View key={idx} style={styles.barRow}>
              <Text style={styles.barLabel} numberOfLines={1}>
                {item.category_name || 'Other'}
              </Text>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    { width: `${percentage}%`, backgroundColor: getColorForIndex(idx) },
                  ]}
                />
              </View>
              <Text style={styles.barValue}>₹{item.total.toFixed(0)}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  const getColorForIndex = (idx) => {
    const colors = ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#F44336', '#00BCD4', '#FFC107', '#E91E63'];
    return colors[idx % colors.length];
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reports</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Personal Expenses Report */}
        <View style={styles.section}>
          <View style={styles.monthNav}>
            <Text onPress={previousMonth} style={styles.navArrow}>
              ‹
            </Text>
            <Text style={styles.monthText}>{monthName()}</Text>
            <Text onPress={nextMonth} style={styles.navArrow}>
              ›
            </Text>
          </View>

          <View style={styles.reportCard}>
            <Text style={styles.reportTitle}>Personal Expenses</Text>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Spent:</Text>
              <Text style={styles.totalAmount}>₹{monthlyTotal.toFixed(0)}</Text>
            </View>

            {monthlySummary.length > 0 && (
              <>
                <Text style={styles.chartTitle}>By Category</Text>
                <BarChart
                  data={monthlySummary}
                  maxValue={Math.max(...monthlySummary.map((s) => s.total))}
                />
              </>
            )}

            {monthlySummary.length === 0 && monthlyExpenses.length === 0 && (
              <Text style={styles.emptyText}>No data for this month</Text>
            )}
          </View>
        </View>

        {/* Trip Settlements Report */}
        {trips.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Trip Settlements</Text>

            {trips.map((trip) => (
              <View key={trip.id} style={styles.reportCard}>
                <Text style={styles.reportTitle}>{trip.name}</Text>

                {tripSettlements[trip.id] && tripSettlements[trip.id].length > 0 ? (
                  <View>
                    <View style={styles.settlementTable}>
                      {tripSettlements[trip.id].map((member, idx) => (
                        <View key={idx} style={styles.settlementRow}>
                          <Text style={styles.settlementMemberName}>{member.name}</Text>
                          <View style={styles.settlementNumbers}>
                            <Text style={styles.settlementNumber}>
                              Paid: ₹{member.paid.toFixed(0)}
                            </Text>
                            <Text style={styles.settlementNumber}>
                              Owes: ₹{member.owes.toFixed(0)}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.settlementBalance,
                              member.balance > 0
                                ? styles.balancePositive
                                : member.balance < 0
                                ? styles.balanceNegative
                                : styles.balanceNeutral,
                            ]}
                          >
                            <Text
                              style={[
                                styles.settlementBalanceText,
                                member.balance > 0
                                  ? styles.balanceTextPositive
                                  : member.balance < 0
                                  ? styles.balanceTextNegative
                                  : styles.balanceTextNeutral,
                              ]}
                            >
                              {member.balance > 0 ? '+' : ''}₹
                              {Math.abs(member.balance).toFixed(0)}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>

                    {/* Settlement Summary */}
                    <View style={styles.settlementSummary}>
                      <Text style={styles.summaryTitle}>Settlement Logic:</Text>
                      {tripSettlements[trip.id].map((member, idx) => {
                        if (member.balance > 0.01) {
                          return (
                            <Text key={idx} style={styles.summaryText}>
                              • {member.name} should receive ₹{member.balance.toFixed(0)}
                            </Text>
                          );
                        } else if (member.balance < -0.01) {
                          return (
                            <Text key={idx} style={styles.summaryText}>
                              • {member.name} should pay ₹{Math.abs(member.balance).toFixed(0)}
                            </Text>
                          );
                        }
                        return null;
                      })}
                    </View>
                  </View>
                ) : (
                  <Text style={styles.emptyText}>No expenses in this trip</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How Settlement Works</Text>
          <Text style={styles.infoText}>
            {'\n'}• Each person's balance = what they paid - what they should pay{'\n'}
            {'\n'}• Positive balance: they should receive money{'\n'}
            {'\n'}• Negative balance: they should pay money{'\n'}
            {'\n'}• The app calculates equal splits based on who was included in each expense.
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
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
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
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  navArrow: {
    fontSize: 24,
    color: '#2196F3',
    fontWeight: '300',
  },
  monthText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  reportCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  totalLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2196F3',
  },
  chartTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000',
    marginTop: 12,
    marginBottom: 8,
  },
  chartContainer: {
    marginBottom: 8,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  barLabel: {
    width: 70,
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  barWrapper: {
    flex: 1,
    height: 24,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 4,
    minWidth: 4,
  },
  barValue: {
    width: 60,
    fontSize: 12,
    fontWeight: '600',
    color: '#000',
    textAlign: 'right',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  settlementTable: {
    marginTop: 8,
  },
  settlementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 12,
  },
  settlementMemberName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
    width: 80,
  },
  settlementNumbers: {
    flex: 1,
  },
  settlementNumber: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
  },
  settlementBalance: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    minWidth: 70,
    alignItems: 'center',
  },
  balancePositive: {
    backgroundColor: '#E8F5E9',
  },
  balanceNegative: {
    backgroundColor: '#FFEBEE',
  },
  balanceNeutral: {
    backgroundColor: '#F5F5F5',
  },
  settlementBalanceText: {
    fontSize: 11,
    fontWeight: '700',
  },
  balanceTextPositive: {
    color: '#2E7D32',
  },
  balanceTextNegative: {
    color: '#C62828',
  },
  balanceTextNeutral: {
    color: '#666',
  },
  settlementSummary: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#F5F5F5',
    padding: 10,
    borderRadius: 6,
  },
  summaryTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000',
    marginBottom: 6,
  },
  summaryText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    lineHeight: 16,
  },
  infoCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1976D2',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#1565C0',
    lineHeight: 18,
  },
});
