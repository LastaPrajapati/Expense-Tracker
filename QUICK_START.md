# 🚀 Quick Start Guide

## Installation (One Time)

```bash
cd expense-tracker-app
npm install expo-sqlite
```

## Running the App

```bash
npx expo start
```

Then:
1. Open Expo Go on your phone (Android or iOS)
2. Scan the QR code displayed in terminal
3. The app will load on your phone

## Using the App

### 📊 Dashboard (Home)
- Shows your spending summary
- Quick stats: monthly spend, trip balance
- Fast access to all features

### 💰 Expenses Tab
- Track daily spending
- Select categories (Food, Travel, etc.)
- Monthly breakdown with bar charts
- Navigate between months

### 🎯 Trips Tab
- Create a new trip
- Add members
- Record bills and who paid
- Select which members to split each bill among
- View who owes whom

### 📈 Reports Tab
- See monthly expense summary
- Category-wise spending
- Trip settlement details
- Clear breakdown of balances

### ⚙️ Settings Tab
- Edit your profile
- Change currency
- See app info
- Clear all data (if needed)

## Example Usage

### Add an Expense
1. Tap **Expenses**
2. Tap the **+** button
3. Enter: "Groceries" | Amount: 2500 | Date: Today
4. Select category: "Groceries"
5. Tap **Add Expense**

### Create a Trip & Split Bill
1. Tap **Trips**
2. Tap **+ Create**
3. Enter trip name: "Pokhara Trip"
4. Enter dates (optional)
5. **View Trip Details**
6. Tap **+ Add Member**: Add "Lasta", "Kristina", "Prabisha"
7. Tap **+ Add Expense**:
   - Title: "Hotel"
   - Amount: 30000
   - Paid by: Lasta
   - Split among: Check all 3 names
   - Tap **Add Expense**
8. **View Reports** to see who owes whom

## 💡 Key Features

✅ All data stored locally on your phone  
✅ No internet needed  
✅ Works offline completely  
✅ Automatic calculations  
✅ Monthly summaries  
✅ Trip settlement tracking  
✅ Clean, modern UI  

## 🔧 What's Inside

- **5 Screens**: Home, Expenses, Trips, Reports, Settings
- **SQLite Database**: Stores all your data locally
- **Automatic Calculations**: Bills split fairly based on selections
- **Monthly Tracking**: View spending by month and category
- **Trip Settlements**: Know exactly who owes whom

## ❓ FAQ

**Q: Will my data be lost if I close the app?**  
A: No! Everything is saved in the local SQLite database.

**Q: Can I use this offline?**  
A: Yes! The entire app works without internet.

**Q: How do I reset everything?**  
A: Go to Settings → Clear All Data (be careful, it can't be undone!)

**Q: Can I change the currency?**  
A: Yes! Go to Settings → Edit Profile and select your currency.

**Q: How do I split a bill unequally?**  
A: The app always splits equally among selected members. For unequal splits, you need to record multiple bills or use the amount fields differently.

---

**Need help?** Check `COMPLETE_GUIDE.md` for detailed documentation.
