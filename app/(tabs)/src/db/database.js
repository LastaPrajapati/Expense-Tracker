import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

if (Platform.OS === 'web') {
  console.warn('expo-sqlite is not supported on web. Run in Expo Go on device/emulator.');
}

const db = SQLite.openDatabase('expenses.db');

function executeSqlAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.transaction(
      tx => {
        tx.executeSql(
          sql,
          params,
          (_, result) => resolve(result),
          (_, err) => {
            reject(err);
            return false;
          }
        );
      },
      err => reject(err)
    );
  });
}

export async function initDB() {
  await executeSqlAsync(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT
    );`
  );

  await executeSqlAsync(
    `CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );`
  );

  const cntRes = await executeSqlAsync('SELECT COUNT(*) as count FROM users;');
  const count = (cntRes.rows && cntRes.rows._array && cntRes.rows._array[0]) ? cntRes.rows._array[0].count : 0;
  if (!count) {
    await executeSqlAsync('INSERT INTO users (name, email) VALUES (?, ?);', ['Default User', 'default@example.com']);
  }
}

export function addExpense({ user_id = null, title, amount, date }) {
  return executeSqlAsync(
    'INSERT INTO expenses (user_id, title, amount, date) VALUES (?, ?, ?, ?);',
    [user_id, title, amount, date]
  );
}

export async function getExpenses() {
  const res = await executeSqlAsync('SELECT * FROM expenses ORDER BY date DESC;');
  return (res.rows && res.rows._array) ? res.rows._array : [];
}