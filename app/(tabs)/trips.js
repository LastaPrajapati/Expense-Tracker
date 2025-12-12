import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import {
    addTripExpense,
    addTripMember,
    calculateTripSettlement,
    createTrip,
    deleteTrip,
    deleteTripExpense,
    deleteTripMember,
    getAllTrips,
    getTripExpenses,
    getTripMembers,
} from '../../db';

export default function TripsScreen() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [tripDetails, setTripDetails] = useState(null);
  const [tripMembers, setTripMembers] = useState([]);
  const [tripExpenses, setTripExpenses] = useState([]);
  const [settlement, setSettlement] = useState([]);

  const [showCreateTrip, setShowCreateTrip] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);

  const [tripName, setTripName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [memberName, setMemberName] = useState('');
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [paidByMember, setPaidByMember] = useState(null);
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [expenseNote, setExpenseNote] = useState('');
  const [selectedSharedMembers, setSelectedSharedMembers] = useState([]);

  useFocusEffect(
    React.useCallback(() => {
      loadTrips();
    }, [])
  );

  const loadTrips = async () => {
    try {
      const data = await getAllTrips();
      setTrips(data);
    } catch (error) {
      console.error('Error loading trips:', error);
    }
  };

  const loadTripDetails = async (tripId) => {
    try {
      const members = await getTripMembers(tripId);
      const expenses = await getTripExpenses(tripId);
      const settle = await calculateTripSettlement(tripId);

      setTripMembers(members);
      setTripExpenses(expenses);
      setSettlement(settle);
      setSelectedTrip(tripId);
    } catch (error) {
      console.error('Error loading trip details:', error);
    }
  };

  const handleCreateTrip = async () => {
    if (!tripName) {
      Alert.alert('Missing Fields', 'Please enter trip name');
      return;
    }

    try {
      await createTrip(tripName, startDate, endDate);
      setTripName('');
      setStartDate('');
      setEndDate('');
      setShowCreateTrip(false);
      loadTrips();
    } catch (error) {
      console.error('Error creating trip:', error);
      Alert.alert('Error', 'Failed to create trip');
    }
  };

  const handleAddMember = async () => {
    if (!memberName) {
      Alert.alert('Missing Fields', 'Please enter member name');
      return;
    }

    try {
      await addTripMember(selectedTrip, memberName);
      setMemberName('');
      setShowAddMember(false);
      loadTripDetails(selectedTrip);
    } catch (error) {
      console.error('Error adding member:', error);
      Alert.alert('Error', 'Failed to add member');
    }
  };

  const handleAddExpense = async () => {
    if (!expenseTitle || !expenseAmount || !paidByMember || selectedSharedMembers.length === 0) {
      Alert.alert('Missing Fields', 'Please fill all fields and select members to split');
      return;
    }

    try {
      await addTripExpense(
        selectedTrip,
        expenseTitle,
        parseFloat(expenseAmount),
        paidByMember,
        expenseDate,
        expenseNote,
        selectedSharedMembers
      );

      setExpenseTitle('');
      setExpenseAmount('');
      setPaidByMember(null);
      setExpenseDate(new Date().toISOString().split('T')[0]);
      setExpenseNote('');
      setSelectedSharedMembers([]);
      setShowAddExpense(false);
      loadTripDetails(selectedTrip);
    } catch (error) {
      console.error('Error adding expense:', error);
      Alert.alert('Error', 'Failed to add expense');
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    Alert.alert('Delete Expense', 'Are you sure?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await deleteTripExpense(expenseId);
            loadTripDetails(selectedTrip);
          } catch (error) {
            console.error('Error deleting expense:', error);
          }
        },
      },
    ]);
  };

  const handleDeleteMember = async (memberId) => {
    Alert.alert('Delete Member', 'This will also remove their expense shares', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await deleteTripMember(memberId);
            loadTripDetails(selectedTrip);
          } catch (error) {
            console.error('Error deleting member:', error);
          }
        },
      },
    ]);
  };

  const handleDeleteTrip = async (tripId) => {
    Alert.alert('Delete Trip', 'This will delete all expenses and members', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await deleteTrip(tripId);
            setSelectedTrip(null);
            loadTrips();
          } catch (error) {
            console.error('Error deleting trip:', error);
          }
        },
      },
    ]);
  };

  if (selectedTrip) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setSelectedTrip(null)}>
            <Text style={styles.backBtn}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.detailTitle}>Trip Details</Text>
          <TouchableOpacity onPress={() => handleDeleteTrip(selectedTrip)}>
            <Text style={styles.deleteBtn}>🗑</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Members */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Members ({tripMembers.length})</Text>
              <TouchableOpacity onPress={() => setShowAddMember(true)}>
                <Text style={styles.addBtn}>+ Add</Text>
              </TouchableOpacity>
            </View>

            {tripMembers.map((member) => {
              const memberSettle = settlement.find((s) => s.id === member.id);
              return (
                <View key={member.id} style={styles.memberCard}>
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    {memberSettle && (
                      <>
                        <Text style={styles.memberStats}>
                          Paid: ₹{memberSettle.paid.toFixed(0)}
                        </Text>
                        <Text style={styles.memberStats}>
                          Owes: ₹{memberSettle.owes.toFixed(0)}
                        </Text>
                      </>
                    )}
                  </View>
                  {memberSettle && (
                    <View
                      style={[
                        styles.memberBalance,
                        memberSettle.balance > 0
                          ? styles.balancePositive
                          : memberSettle.balance < 0
                          ? styles.balanceNegative
                          : styles.balanceNeutral,
                      ]}
                    >
                      <Text
                        style={[
                          styles.balanceText,
                          memberSettle.balance > 0
                            ? styles.balanceTextPositive
                            : memberSettle.balance < 0
                            ? styles.balanceTextNegative
                            : styles.balanceTextNeutral,
                        ]}
                      >
                        {memberSettle.balance > 0 ? '+' : ''}₹
                        {Math.abs(memberSettle.balance).toFixed(0)}
                      </Text>
                    </View>
                  )}
                  <TouchableOpacity onPress={() => handleDeleteMember(member.id)}>
                    <Text style={styles.memberDeleteBtn}>✕</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>

          {/* Expenses */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Expenses ({tripExpenses.length})</Text>
              <TouchableOpacity onPress={() => setShowAddExpense(true)}>
                <Text style={styles.addBtn}>+ Add</Text>
              </TouchableOpacity>
            </View>

            {tripExpenses.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No expenses yet</Text>
              </View>
            ) : (
              tripExpenses.map((exp) => (
                <View key={exp.id} style={styles.expenseCard}>
                  <View style={styles.expenseHeader}>
                    <View>
                      <Text style={styles.expenseTitle}>{exp.title}</Text>
                      <Text style={styles.expenseBy}>Paid by {exp.paid_by_name}</Text>
                    </View>
                    <Text style={styles.expenseAmount}>₹{exp.amount.toFixed(0)}</Text>
                  </View>
                  <View style={styles.expenseFooter}>
                    <Text style={styles.expenseDate}>{exp.date}</Text>
                    {exp.note && (
                      <Text style={styles.expenseNote} numberOfLines={1}>
                        {exp.note}
                      </Text>
                    )}
                    <TouchableOpacity
                      onPress={() => handleDeleteExpense(exp.id)}
                      style={styles.expenseDeleteBtn}
                    >
                      <Text style={styles.expenseDeleteText}>🗑</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={{ height: 30 }} />
        </ScrollView>

        {/* Add Member Modal */}
        <Modal
          visible={showAddMember}
          transparent
          animationType="slide"
          onRequestClose={() => setShowAddMember(false)}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowAddMember(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Add Member</Text>
              <View style={{ width: 30 }} />
            </View>

            <View style={styles.modalContent}>
              <Text style={styles.inputLabel}>Member Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter name"
                value={memberName}
                onChangeText={setMemberName}
                placeholderTextColor="#999"
              />

              <TouchableOpacity style={styles.submitBtn} onPress={handleAddMember}>
                <Text style={styles.submitBtnText}>Add Member</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </Modal>

        {/* Add Expense Modal */}
        <Modal
          visible={showAddExpense}
          transparent
          animationType="slide"
          onRequestClose={() => setShowAddExpense(false)}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowAddExpense(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Add Expense</Text>
              <View style={{ width: 30 }} />
            </View>

            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Hotel, Dinner"
                value={expenseTitle}
                onChangeText={setExpenseTitle}
                placeholderTextColor="#999"
              />

              <Text style={styles.inputLabel}>Amount *</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                value={expenseAmount}
                onChangeText={setExpenseAmount}
                keyboardType="decimal-pad"
                placeholderTextColor="#999"
              />

              <Text style={styles.inputLabel}>Paid By *</Text>
              {tripMembers.length === 0 ? (
                <Text style={styles.emptyText}>Add members first</Text>
              ) : (
                <View style={styles.memberSelectContainer}>
                  {tripMembers.map((member) => (
                    <TouchableOpacity
                      key={member.id}
                      style={[
                        styles.memberSelectChip,
                        paidByMember === member.id && styles.memberSelectChipActive,
                      ]}
                      onPress={() => setPaidByMember(member.id)}
                    >
                      <Text
                        style={[
                          styles.memberSelectChipText,
                          paidByMember === member.id && styles.memberSelectChipTextActive,
                        ]}
                      >
                        {member.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={styles.inputLabel}>Split Among *</Text>
              {tripMembers.length === 0 ? (
                <Text style={styles.emptyText}>Add members first</Text>
              ) : (
                <View>
                  {tripMembers.map((member) => (
                    <TouchableOpacity
                      key={member.id}
                      style={styles.checkboxRow}
                      onPress={() => {
                        const newSelected = selectedSharedMembers.includes(member.id)
                          ? selectedSharedMembers.filter((id) => id !== member.id)
                          : [...selectedSharedMembers, member.id];
                        setSelectedSharedMembers(newSelected);
                      }}
                    >
                      <Text style={styles.checkbox}>
                        {selectedSharedMembers.includes(member.id) ? '☑' : '☐'}
                      </Text>
                      <Text style={styles.checkboxLabel}>{member.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={styles.inputLabel}>Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                value={expenseDate}
                onChangeText={setExpenseDate}
                placeholderTextColor="#999"
              />

              <Text style={styles.inputLabel}>Note</Text>
              <TextInput
                style={[styles.input, styles.noteInput]}
                placeholder="Optional note"
                value={expenseNote}
                onChangeText={setExpenseNote}
                placeholderTextColor="#999"
                multiline
              />

              <TouchableOpacity style={styles.submitBtn} onPress={handleAddExpense}>
                <Text style={styles.submitBtnText}>Add Expense</Text>
              </TouchableOpacity>

              <View style={{ height: 30 }} />
            </ScrollView>
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Trips & Bills</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Trips ({trips.length})</Text>
            <TouchableOpacity onPress={() => setShowCreateTrip(true)}>
              <Text style={styles.addBtn}>+ Create</Text>
            </TouchableOpacity>
          </View>

          {trips.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No trips yet. Create one to split bills!</Text>
            </View>
          ) : (
            trips.map((trip) => (
              <TouchableOpacity
                key={trip.id}
                style={styles.tripCard}
                onPress={() => loadTripDetails(trip.id)}
              >
                <View>
                  <Text style={styles.tripName}>{trip.name}</Text>
                  {trip.start_date && (
                    <Text style={styles.tripDate}>
                      {new Date(trip.start_date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                      {trip.end_date ? ' - ' + new Date(trip.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                    </Text>
                  )}
                </View>
                <Text style={styles.tripArrow}>›</Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Create Trip Modal */}
      <Modal
        visible={showCreateTrip}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateTrip(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateTrip(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Trip</Text>
            <View style={{ width: 30 }} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.inputLabel}>Trip Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Pokhara Trip"
              value={tripName}
              onChangeText={setTripName}
              placeholderTextColor="#999"
            />

            <Text style={styles.inputLabel}>Start Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={startDate}
              onChangeText={setStartDate}
              placeholderTextColor="#999"
            />

            <Text style={styles.inputLabel}>End Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={endDate}
              onChangeText={setEndDate}
              placeholderTextColor="#999"
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleCreateTrip}>
              <Text style={styles.submitBtnText}>Create Trip</Text>
            </TouchableOpacity>

            <View style={{ height: 30 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backBtn: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  deleteBtn: {
    fontSize: 18,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  addBtn: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  emptyState: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  tripCard: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#9C27B0',
  },
  tripName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  tripDate: {
    fontSize: 12,
    color: '#999',
  },
  tripArrow: {
    fontSize: 20,
    color: '#666',
  },
  memberCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  memberStats: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  memberBalance: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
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
  balanceText: {
    fontSize: 12,
    fontWeight: '600',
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
  memberDeleteBtn: {
    fontSize: 16,
    color: '#999',
  },
  expenseCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  expenseTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  expenseBy: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  expenseAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2196F3',
  },
  expenseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expenseDate: {
    fontSize: 12,
    color: '#999',
  },
  expenseNote: {
    fontSize: 11,
    color: '#999',
    flex: 1,
  },
  expenseDeleteBtn: {
    paddingHorizontal: 8,
  },
  expenseDeleteText: {
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalClose: {
    fontSize: 24,
    color: '#666',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000',
  },
  noteInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  memberSelectContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memberSelectChip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  memberSelectChipActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  memberSelectChipText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  memberSelectChipTextActive: {
    color: '#fff',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  checkbox: {
    fontSize: 18,
    marginRight: 10,
    color: '#2196F3',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  submitBtn: {
    backgroundColor: '#2196F3',
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
