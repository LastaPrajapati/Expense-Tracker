import { useEffect, useState } from 'react';
import { Button, FlatList, Platform, Text, View } from 'react-native';
import { addExpense, getExpenses, initDB } from './src/db/database';

export default function App() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    (async () => {
      if (Platform.OS === 'web') {
        console.warn('Running on web — sqlite will not work. Use Expo Go on device/emulator.');
        return;
      }
      try {
        await initDB();
        await load();
      } catch (e) {
        console.error('DB init/load error:', e);
      }
    })();
  }, []);

  async function load() {
    try {
      const rows = await getExpenses();
      setItems(rows);
    } catch (e) {
      console.error('Load error:', e);
    }
  }

  async function addSample() {
    try {
      await addExpense({ title: 'Coffee', amount: 3.5, date: new Date().toISOString() });
      await load();
    } catch (e) {
      console.error('Insert error:', e);
    }
  }

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Button title="Add sample expense" onPress={addSample} />
      <FlatList
        data={items}
        keyExtractor={i => String(i.id)}
        renderItem={({ item }) => (
          <Text>{item.title} — {item.amount} — {new Date(item.date).toLocaleString()}</Text>
        )}
      />
    </View>
  );
}