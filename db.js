// db.js
// Lasta Prajapati – Expense Tracker & Bill Splitter
// Uses expo-sqlite (async API) with real tables + seed data

import * as SQLite from 'expo-sqlite';

let dbInstance = null;

// ---------- helpers ----------

// exported because _layout / other screens call getDatabase()
export async function getDatabase() {
  if (dbInstance) return dbInstance;

  if (!SQLite || typeof SQLite.openDatabaseAsync !== 'function') {
    throw new Error('expo-sqlite is not available. Did you install expo-sqlite?');
  }

  dbInstance = await SQLite.openDatabaseAsync('expense_tracker.db');
  await initTables(dbInstance);
  return dbInstance;
}

async function initTables(db) {
  // Create tables (user, categories, personal, trips, members, expenses, shares)
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    -- Users table (device owner)
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      currency TEXT DEFAULT 'NPR',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Categories table
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE
    );

    -- Personal expenses table
    CREATE TABLE IF NOT EXISTS personal_expenses (
      id INTEGER PRIMARY KEY,
      user_id INTEGER,
      category_id INTEGER,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      note TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Trips
    CREATE TABLE IF NOT EXISTS trips (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      start_date TEXT,
      end_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Trip members
    CREATE TABLE IF NOT EXISTS trip_members (
      id INTEGER PRIMARY KEY,
      trip_id INTEGER NOT NULL,
      name TEXT NOT NULL
    );

    -- Trip expenses
    CREATE TABLE IF NOT EXISTS trip_expenses (
      id INTEGER PRIMARY KEY,
      trip_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      paid_by_member_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      note TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- How each expense is shared across members
    CREATE TABLE IF NOT EXISTS trip_expense_shares (
      id INTEGER PRIMARY KEY,
      expense_id INTEGER NOT NULL,
      member_id INTEGER NOT NULL,
      share_amount REAL NOT NULL
    );
  `);

  // Seed default user if none
  const userCount = await db.getFirstAsync(
    'SELECT COUNT(*) as count FROM users'
  );
  if (!userCount || userCount.count === 0) {
    await db.runAsync(
      `INSERT INTO users (id, name, currency) VALUES (1, ?, ?)`,
      ['My Account', 'NPR']
    );
  }

  // Seed some default categories if none
  const catCount = await db.getFirstAsync(
    'SELECT COUNT(*) as count FROM categories'
  );
  if (!catCount || catCount.count === 0) {
    const defaultCats = ['Food', 'Travel', 'Shopping', 'Bills', 'Other'];
    for (const name of defaultCats) {
      await db.runAsync('INSERT INTO categories (name) VALUES (?)', [name]);
    }
  }
}

// Utility: monthKey = 'YYYY-MM' -> [startDate, endDate)
function getMonthRange(monthKey) {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);

  const start = `${year}-${String(month).padStart(2, '0')}-01`;

  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  const end = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;

  return { start, end };
}

// ---------- USER / SETTINGS ----------

export async function getUser() {
  const db = await getDatabase();
  const row = await db.getFirstAsync(
    'SELECT * FROM users WHERE id = 1'
  );
  return (
    row || {
      id: 1,
      name: 'My Account',
      currency: 'NPR',
    }
  );
}

export async function updateUser(name, currency) {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE users SET name = ?, currency = ? WHERE id = 1',
    [name, currency]
  );
}

export async function clearAllData() {
  const db = await getDatabase();

  await db.execAsync(`
    DELETE FROM trip_expense_shares;
    DELETE FROM trip_expenses;
    DELETE FROM trip_members;
    DELETE FROM trips;
    DELETE FROM personal_expenses;
  `);

  // keep user & categories; they were seeded already
}

// ---------- PERSONAL EXPENSES ----------

// Load all categories
export async function getAllCategories() {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    'SELECT id, name FROM categories ORDER BY name ASC'
  );
  return rows;
}

// Get all expenses for a monthKey = "YYYY-MM"
export async function getPersonalExpenses(monthKey) {
  const db = await getDatabase();
  const { start, end } = getMonthRange(monthKey);

  const rows = await db.getAllAsync(
    `
      SELECT p.id, p.title, p.amount, p.date, p.note,
             c.name AS category_name
      FROM personal_expenses p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.date >= ? AND p.date < ?
      ORDER BY p.date DESC, p.id DESC;
    `,
    [start, end]
  );
  return rows;
}

// For the summary card: total per category in that month
export async function getMonthlyExpenseSummary(monthKey) {
  const db = await getDatabase();
  const { start, end } = getMonthRange(monthKey);

  const rows = await db.getAllAsync(
    `
      SELECT c.name AS category_name,
             SUM(p.amount) AS total
      FROM personal_expenses p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.date >= ? AND p.date < ?
      GROUP BY c.name
      ORDER BY total DESC;
    `,
    [start, end]
  );
  return rows;
}

// Insert a new expense
export async function addPersonalExpense(
  categoryId,
  title,
  amount,
  date,
  note
) {
  const db = await getDatabase();

  await db.runAsync(
    `
      INSERT INTO personal_expenses
        (user_id, category_id, title, amount, date, note)
      VALUES (1, ?, ?, ?, ?, ?);
    `,
    [categoryId, title, amount, date, note || null]
  );
}

// Delete expense by id
export async function deletePersonalExpense(id) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM personal_expenses WHERE id = ?', [id]);
}

// ---------- TRIPS & BILL SPLITTING ----------

// Create a new trip
export async function createTrip(name, startDate, endDate) {
  const db = await getDatabase();
  await db.runAsync(
    `
      INSERT INTO trips (name, start_date, end_date)
      VALUES (?, ?, ?);
    `,
    [name, startDate || null, endDate || null]
  );
}

// Get all trips
export async function getAllTrips() {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    `
      SELECT id, name, start_date, end_date, created_at
      FROM trips
      ORDER BY created_at DESC;
    `
  );
  return rows;
}

// Delete entire trip (and related rows)
export async function deleteTrip(tripId) {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM trip_expense_shares
      WHERE expense_id IN (SELECT id FROM trip_expenses WHERE trip_id = ${tripId});
    DELETE FROM trip_expenses WHERE trip_id = ${tripId};
    DELETE FROM trip_members WHERE trip_id = ${tripId};
    DELETE FROM trips WHERE id = ${tripId};
  `);
}

// Trip members
export async function addTripMember(tripId, name) {
  const db = await getDatabase();
  await db.runAsync(
    `
      INSERT INTO trip_members (trip_id, name)
      VALUES (?, ?);
    `,
    [tripId, name]
  );
}

export async function getTripMembers(tripId) {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    `
      SELECT id, name, trip_id
      FROM trip_members
      WHERE trip_id = ?
      ORDER BY name ASC;
    `,
    [tripId]
  );
  return rows;
}

export async function deleteTripMember(memberId) {
  const db = await getDatabase();

  // Remove that member's shares
  await db.runAsync(
    'DELETE FROM trip_expense_shares WHERE member_id = ?',
    [memberId]
  );

  // Optionally keep expenses they paid for; we just remove the member row
  await db.runAsync(
    'DELETE FROM trip_members WHERE id = ?',
    [memberId]
  );
}

// Trip expenses
export async function addTripExpense(
  tripId,
  title,
  amount,
  paidByMemberId,
  date,
  note,
  sharedMemberIds // array of member IDs
) {
  const db = await getDatabase();

  // Insert expense
  const result = await db.runAsync(
    `
      INSERT INTO trip_expenses
        (trip_id, title, amount, paid_by_member_id, date, note)
      VALUES (?, ?, ?, ?, ?, ?);
    `,
    [tripId, title, amount, paidByMemberId, date, note || null]
  );

  // result.lastInsertRowId is available on expo-sqlite async API
  const expenseId = result.lastInsertRowId;

  if (sharedMemberIds && sharedMemberIds.length > 0) {
    const shareAmount = amount / sharedMemberIds.length;

    for (const memberId of sharedMemberIds) {
      await db.runAsync(
        `
          INSERT INTO trip_expense_shares
            (expense_id, member_id, share_amount)
          VALUES (?, ?, ?);
        `,
        [expenseId, memberId, shareAmount]
      );
    }
  }
}

export async function getTripExpenses(tripId) {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    `
      SELECT e.id,
             e.title,
             e.amount,
             e.date,
             e.note,
             e.paid_by_member_id,
             m.name AS paid_by_name
      FROM trip_expenses e
      LEFT JOIN trip_members m ON e.paid_by_member_id = m.id
      WHERE e.trip_id = ?
      ORDER BY e.date DESC, e.id DESC;
    `,
    [tripId]
  );
  return rows;
}

export async function deleteTripExpense(expenseId) {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM trip_expense_shares WHERE expense_id = ${expenseId};
    DELETE FROM trip_expenses WHERE id = ${expenseId};
  `);
}

// Calculate settlement for a trip:
// for each member: paid (what they paid), owes (their share), balance = paid - owes
export async function calculateTripSettlement(tripId) {
  const db = await getDatabase();

  const members = await getTripMembers(tripId);
  const result = [];

  for (const member of members) {
    const paidRow = await db.getFirstAsync(
      `
        SELECT COALESCE(SUM(amount), 0) AS paid
        FROM trip_expenses
        WHERE trip_id = ? AND paid_by_member_id = ?;
      `,
      [tripId, member.id]
    );

    const owesRow = await db.getFirstAsync(
      `
        SELECT COALESCE(SUM(s.share_amount), 0) AS owes
        FROM trip_expense_shares s
        JOIN trip_expenses e ON s.expense_id = e.id
        WHERE e.trip_id = ? AND s.member_id = ?;
      `,
      [tripId, member.id]
    );

    const paid = paidRow?.paid || 0;
    const owes = owesRow?.owes || 0;
    const balance = paid - owes;

    result.push({
      id: member.id,
      name: member.name,
      paid,
      owes,
      balance,
    });
  }

  return result;
}
