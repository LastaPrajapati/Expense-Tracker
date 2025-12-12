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
  addPersonalExpense,
  deletePersonalExpense,
  getAllCategories,
  getMonthlyExpenseSummary,
  getPersonalExpenses,
} from '../../db';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function ExpensesScreen() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);

  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadExpenses();
      loadCategories();
    }, [currentMonth])
  );

  const loadCategories = async () => {
    try {
      const cats = await getAllCategories();
      setCategories(cats);

      // If there are categories and none selected yet, select the first one
      if (cats.length > 0 && !selectedCategory) {
        setSelectedCategory(cats[0].id);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadExpenses = async () => {
    try {
      const data = await getPersonalExpenses(currentMonth);
      setExpenses(data);

      const summary = await getMonthlyExpenseSummary(currentMonth);
      setMonthlySummary(summary);

      const total = data.reduce((sum, exp) => sum + exp.amount, 0);
      setMonthlyTotal(total);
    } catch (error) {
      console.error('Error loading expenses:', error);
    }
  };

  // ---------- FIXED VALIDATION HERE ----------
  const handleAddExpense = async () => {
    // Only check title and amount as required
    if (!title.trim() || !amount.trim()) {
      Alert.alert('Missing Fields', 'Please fill in title and amount');
      return;
    }

    try {
      await addPersonalExpense(
        categories.length > 0 ? selectedCategory : null, // category can be null
        title.trim(),
        parseFloat(amount),
        date,
        note.trim()
      );

      // Reset form
      setTitle('');
      setAmount('');
      setNote('');
      setDate(new Date().toISOString().split('T')[0]);
      setShowAddModal(false);

      loadExpenses();
    } catch (error) {
      console.error('Error adding expense:', error);
      Alert.alert('Error', 'Failed to add expense');
    }
  };
  // -------------------------------------------

  const handleDeleteExpense = async (id) => {
    Alert.alert('Delete Expense', 'Are you sure?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await deletePersonalExpense(id);
            loadExpenses();
          } catch (error) {
            console.error('Error deleting expense:', error);
          }
        },
      },
    ]);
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

  const monthName = () => {
    const [year, month] = currentMonth.split('-');
    return `${MONTHS[parseInt(month) - 1]} ${year}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Expenses</Text>
      </View>

      {/* Month Navigation */}
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={previousMonth}>
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthText}>{monthName()}</Text>
        <TouchableOpacity onPress={nextMonth}>
          <Text style={styles.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Month Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total This Month</Text>
          <Text style={styles.summaryAmount}>₹{monthlyTotal.toFixed(0)}</Text>

          {monthlySummary.length > 0 && (
            <View style={styles.categoryBreakdown}>
              <Text style={styles.breakdownTitle}>By Category</Text>
              {monthlySummary.map((item, idx) => (
                <View key={idx} style={styles.breakdownRow}>
                  <Text style={styles.categoryName}>{item.category_name || 'Other'}</Text>
                  <Text style={styles.categoryAmount}>₹{item.total.toFixed(0)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Expenses List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Expenses ({expenses.length})
          </Text>

          {expenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No expenses this month</Text>
            </View>
          ) : (
            expenses.map((exp) => (
              <View key={exp.id} style={styles.expenseCard}>
                <View style={styles.expenseHeader}>
                  <View>
                    <Text style={styles.expenseTitle}>{exp.title}</Text>
                    <Text style={styles.expenseCategory}>{exp.category_name}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>₹{exp.amount.toFixed(0)}</Text>
                </View>

                <View style={styles.expenseFooter}>
                  <Text style={styles.expenseDate}>
                    {new Date(exp.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                  {exp.note && (
                    <Text style={styles.expenseNote} numberOfLines={1}>
                      {exp.note}
                    </Text>
                  )}
                  <TouchableOpacity
                    onPress={() => handleDeleteExpense(exp.id)}
                    style={styles.deleteBtn}
                  >
                    <Text style={styles.deleteBtnText}>🗑</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Add Expense Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Expense</Text>
            <View style={{ width: 30 }} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.inputLabel}>Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Groceries, Gas"
              value={title}
              onChangeText={setTitle}
              placeholderTextColor="#999"
            />

            <Text style={styles.inputLabel}>Category *</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
            >
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    selectedCategory === cat.id && styles.categoryChipActive,
                  ]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      selectedCategory === cat.id && styles.categoryChipTextActive,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.inputLabel}>Amount *</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholderTextColor="#999"
            />

            <Text style={styles.inputLabel}>Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={date}
              onChangeText={setDate}
              placeholderTextColor="#999"
            />

            <Text style={styles.inputLabel}>Note</Text>
            <TextInput
              style={[styles.input, styles.noteInput]}
              placeholder="Optional note"
              value={note}
              onChangeText={setNote}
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
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  navArrow: {
    fontSize: 28,
    color: '#2196F3',
    fontWeight: '300',
  },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  summaryCard: {
    margin: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
  },
  summaryAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2196F3',
    marginBottom: 12,
  },
  categoryBreakdown: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  breakdownTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  categoryName: {
    fontSize: 13,
    color: '#666',
  },
  categoryAmount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000',
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  expenseCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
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
  expenseCategory: {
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
  deleteBtn: {
    paddingHorizontal: 8,
  },
  deleteBtnText: {
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: '300',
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
  categoryScroll: {
    marginBottom: 12,
  },
  categoryChip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  categoryChipActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  categoryChipText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: '#fff',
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
