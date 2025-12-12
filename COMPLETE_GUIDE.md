# 📊 Bill Splitter + Expense Tracker App

A complete React Native Expo app for tracking personal expenses and splitting bills with friends. Built with modern functional components, hooks, and SQLite for local data persistence.

## ✨ Features

### 1. **Home / Dashboard**
- Quick summary of total spending (this month)
- Trip spending overview
- Balance tracking (how much you paid vs. owe)
- Quick action buttons to navigate to other screens
- Clean, modern card-based layout

### 2. **Personal Expense Tracker**
- Add/edit/delete expenses with:
  - Title and description
  - Category (Food, Groceries, Clothes, Travel, Entertainment, Utilities, Healthcare, Shopping, Other)
  - Amount
  - Date
  - Optional notes
- Monthly summary with category breakdown
- Bar charts showing spending by category
- Month navigation to view historical data
- All data stored in SQLite

### 3. **Trip / Bill Splitter**
- Create trips or groups (e.g., "Pokhara Trip")
- Add members to trips
- Add expenses with:
  - Who paid the bill
  - Who should split the cost (select multiple members)
  - Equal division among selected members
  - Amount, date, and notes
- Automatic settlement calculation showing:
  - How much each member paid
  - How much each member owes
  - Who needs to pay whom and how much
- Supports unequal contributions and partial participation
- Example: If someone only ordered veg and didn't drink alcohol, they can be excluded from that bill's split

### 4. **Reports & Analytics**
- Monthly personal expense summary
- Category-wise breakdown with visual bar charts
- Trip-by-trip settlement details
- Clear indication of balances (who owes, who receives)
- Settlement logic explanation

### 5. **Settings & Profile**
- Edit user profile (name, default currency)
- Currency selection (NPR, USD, INR, EUR, GBP)
- About section with app info
- Features overview
- Clear all data option (with confirmation)

## 🗄️ Database Schema (SQLite)

```
users(id, name, currency)
categories(id, name)
personal_expenses(id, user_id, category_id, title, amount, date, note)
trips(id, name, start_date, end_date)
trip_members(id, trip_id, name)
trip_expenses(id, trip_id, title, amount, paid_by_member_id, date, note)
trip_expense_shares(id, trip_expense_id, member_id, share_amount)
```

All data is stored locally on the device. No cloud sync is needed.

## 🚀 Getting Started

### Prerequisites
- Node.js and npm installed
- Expo CLI (or use `npx expo`)
- A phone with Expo Go app installed (for testing)

### Installation

1. Navigate to the project directory:
```bash
cd expense-tracker-app
```

2. Install dependencies (already done):
```bash
npm install
npm install expo-sqlite
```

3. Start the development server:
```bash
npx expo start
```

4. On your phone, open Expo Go and scan the QR code shown in the terminal

### Project Structure

```
app/
  ├── _layout.tsx                 # Root layout with DB initialization
  └── (tabs)/
      ├── _layout.tsx             # Tab navigation setup
      ├── index.js                # Redirect to home.js
      ├── home.js                 # Dashboard screen
      ├── expenses.js             # Personal expenses tracker
      ├── trips.js                # Trip/bill splitter
      ├── reports.js              # Analytics & reports
      └── settings.js             # Profile & settings

db.js                             # SQLite database layer with all CRUD operations
```

## 📱 UI/UX Design

- **Color Scheme**: Light theme with blue accents (#2196F3)
- **Components**: Native React Native components only (no external UI libraries)
- **Layout**: Clean, modern iOS-style design with:
  - Rounded cards with subtle shadows
  - Bottom tab navigation (5 tabs)
  - Smooth transitions and modals
  - Responsive design for all phone sizes
- **Typography**: Clear hierarchy with consistent font sizes
- **Spacing**: Generous padding and margins for readability

## 🔄 Key Flows

### Adding a Personal Expense
1. Tap "Expenses" tab
2. Tap "+" button (FAB)
3. Enter title, select category, enter amount, date, and optional note
4. Tap "Add Expense"
5. Data is saved to SQLite and list updates automatically

### Creating a Trip & Splitting Bills
1. Tap "Trips" tab → "Create Trip"
2. Enter trip name and optional dates
3. Tap the trip to enter trip details
4. "Add Member" - add each person participating
5. "Add Expense" - record bills with:
   - Who paid
   - How much
   - Which members to split among
6. View settlement showing who owes whom

### Viewing Reports
1. Tap "Reports" tab
2. Navigate months to see different periods
3. View category breakdown with bar charts
4. See trip settlements with detailed calculations
5. Understand how balances were calculated

## 💾 Data Persistence

- All data is stored in **SQLite** locally on the device
- Database is created automatically on first app launch
- Default categories and user are initialized
- No internet required - everything works offline
- Data persists even after closing the app

## 🛠️ Technical Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Hooks (useState, useEffect, useFocusEffect)
- **Database**: SQLite via expo-sqlite
- **Styling**: React Native StyleSheet
- **Language**: JavaScript (ES6+)

## 📋 Example Scenarios

### Scenario 1: Pokhara Trip
- Lasta paid ₹100,000 (should pay ₹40,000)
- Kristina paid ₹50,000 (should pay ₹40,000)
- Prabisha paid ₹20,000 (should pay ₹40,000)
- Kabita paid ₹10,000 (should pay ₹40,000)

**Settlements:**
- Lasta receives ₹60,000
- Kristina receives ₹10,000
- Prabisha owes ₹20,000
- Kabita owes ₹30,000

### Scenario 2: Restaurant Bill (Catwalk)
- Total bill: ₹30,000
- Paid by: Lasta
- One person only had veg, didn't drink alcohol
- Split among: Lasta, Kristina, Prabisha (3 people, not 4)
- Each pays: ₹10,000

The app calculates this correctly by allowing you to select which members to include in each expense split.

## 🎨 Customization

You can customize:
- **Currency Symbol**: Edit in settings or modify default in `db.js`
- **Categories**: Add new categories in the database initialization
- **Colors**: Modify hex color codes in screen files (e.g., `#2196F3` for blue)
- **Themes**: Supports light/dark mode detection

## 🐛 Troubleshooting

### App crashes on startup
- Ensure `expo-sqlite` is installed: `npm install expo-sqlite`
- Clear cache: `npx expo start --clear`

### Database not persisting
- Check SQLite is available on your device
- Try clearing app data and restarting

### UI not displaying correctly
- Ensure you're using a modern Expo SDK
- Test on a physical device instead of emulator if possible

## 📝 Notes

- The app stores the current user as "My Account" in the database
- All calculations are done client-side in real-time
- No external API calls are made
- Maximum compatibility with various Android and iOS versions

## 🎓 Learning Resources

This app demonstrates:
- React Hooks and functional components
- SQLite integration with React Native
- File-based routing with Expo Router
- Tab navigation
- Modal dialogs
- Form handling
- Data calculations and aggregations
- Local data persistence

## 📄 License

This project is open source and available under the MIT License.

---

**Ready to use!** Run `npx expo start` and scan the QR code on your phone to test the app.
