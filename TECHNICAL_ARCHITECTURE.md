# 🏗️ Technical Architecture

## Project Overview

This is a **React Native + Expo** mobile app for tracking personal expenses and splitting bills with friends. All data is stored locally using **SQLite**.

## File Structure

```
expense-tracker-app/
├── app/
│   ├── _layout.tsx                 # Root layout - initializes DB
│   ├── modal.tsx                   # Modal screen (existing)
│   └── (tabs)/
│       ├── _layout.tsx             # Tab navigation - 5 screens
│       ├── index.js                # Redirect to home
│       ├── home.js                 # Dashboard/Home screen
│       ├── expenses.js             # Personal expense tracker
│       ├── trips.js                # Trip/Bill splitter
│       ├── reports.js              # Analytics & reports
│       └── settings.js             # Profile & settings
│
├── db.js                           # Database layer (SQLite operations)
├── package.json                    # Dependencies
├── app.json                        # Expo config
├── tsconfig.json                   # TypeScript config
├── QUICK_START.md                  # Quick start guide
└── COMPLETE_GUIDE.md               # Detailed documentation
```

## Database Layer (`db.js`)

### Responsibilities
- Initialize SQLite database
- Create tables on first run
- Insert default data (user, categories)
- CRUD operations for all entities
- Complex queries (settlements, summaries)

### Key Functions

#### Database Initialization
```javascript
getDatabase()              // Get DB instance
initializeTables()         // Create tables & defaults
```

#### User Management
```javascript
getUser()                  // Get current user
updateUser(name, currency) // Update user profile
```

#### Personal Expenses
```javascript
addPersonalExpense()       // Add expense
getPersonalExpenses()      // Get by month
deletePersonalExpense()    // Delete
getMonthlyExpenseSummary() // Get category breakdown
```

#### Trip Management
```javascript
createTrip()               // Create new trip
getAllTrips()              // Get all trips
getTripDetails()           // Get trip by ID
deleteTrip()               // Delete entire trip

addTripMember()            // Add member to trip
getTripMembers()           // Get all members
deleteTripMember()         // Remove member

addTripExpense()           // Add bill with splits
getTripExpenses()          // Get bills for trip
getTripExpenseShares()     // Get who owes what for a bill
deleteTripExpense()        // Delete bill

calculateTripSettlement()  // Calculate who owes whom
```

#### Utility
```javascript
getAllCategories()         // Get all expense categories
clearAllData()            // Reset everything (⚠️)
```

## Screen Architecture

### Home Screen (`home.js`)
- **Purpose**: Dashboard with quick summary
- **State**: Monthly spent, trip balance, trip count
- **Updates**: Loads on focus with `useFocusEffect`
- **Actions**: Navigate to other tabs

### Expenses Screen (`expenses.js`)
- **Purpose**: Track personal spending
- **Features**:
  - Add/edit/delete expenses
  - Category selection
  - Monthly navigation
  - Summary by category
  - Bar chart visualization
- **State**: Expenses, categories, month, modal open/close
- **Database**: `personal_expenses` table

### Trips Screen (`trips.js`)
- **Purpose**: Create trips and split bills
- **Views**: 
  1. Trip list (main view)
  2. Trip details (members, expenses, settlements)
- **Features**:
  - Create trips
  - Add/delete members
  - Add/delete expenses
  - Select who pays and who splits
  - Automatic settlement calculation
- **State**: Trips, current trip, members, expenses, settlement data

### Reports Screen (`reports.js`)
- **Purpose**: Analytics and summaries
- **Features**:
  - Monthly expense breakdown
  - Category bar charts
  - Trip settlement tables
  - Settlement logic explanation
- **State**: Current month, expenses, trips, settlements
- **Visualization**: Custom bar charts using FlatList

### Settings Screen (`settings.js`)
- **Purpose**: Profile and app management
- **Features**:
  - Edit user name and currency
  - About section
  - Features list
  - Clear all data
- **Modals**: Edit profile modal
- **Actions**: Update user, reset database

## Navigation Flow

```
┌─────────────────┐
│   Root Layout   │ (Initialize DB)
└────────┬────────┘
         │
    ┌────┴─────────────────────────────────┐
    │      Tab Navigation (5 screens)       │
    │                                       │
    ├─ Home (Dashboard)                    │
    ├─ Expenses (Personal tracker)         │
    ├─ Trips (Bill splitter)              │
    ├─ Reports (Analytics)                 │
    └─ Settings (Profile & data)           │
         │
         ├─ Each screen has modals for:
         │  - Add/Edit operations
         │  - Confirmations
         │  - Selection pickers
         │
         └─ useFocusEffect reloads data
            on screen entry
```

## State Management

### Approach
- **No Redux/Context**: Keeps it simple
- **React Hooks**: `useState`, `useEffect`, `useFocusEffect`
- **Data Source**: SQLite queries (not just React state)
- **Sync**: `useFocusEffect` re-queries DB on screen focus

### Pattern for Each Screen
```javascript
const [data, setData] = useState([]);

useFocusEffect(
  React.useCallback(() => {
    loadData(); // Query DB
  }, [])
);

const loadData = async () => {
  try {
    const result = await db.getAllAsync(...);
    setData(result);
  } catch (error) { ... }
};
```

## Data Persistence

### SQLite Tables

**users**
- id (PK)
- name
- currency
- created_at

**categories**
- id (PK)
- name (unique)

**personal_expenses**
- id (PK)
- user_id (FK → users)
- category_id (FK → categories)
- title, amount, date, note
- created_at

**trips**
- id (PK)
- name, start_date, end_date
- created_at

**trip_members**
- id (PK)
- trip_id (FK → trips)
- name

**trip_expenses**
- id (PK)
- trip_id (FK → trips)
- paid_by_member_id (FK → trip_members)
- title, amount, date, note
- created_at

**trip_expense_shares**
- id (PK)
- trip_expense_id (FK → trip_expenses)
- member_id (FK → trip_members)
- share_amount

### Relationships
```
users
  ↓
personal_expenses ← categories

trips
  ├─ trip_members
  └─ trip_expenses → trip_members (paid_by)
      └─ trip_expense_shares → trip_members
```

## Key Algorithms

### Settlement Calculation
```
For each member:
  Total Paid = sum of all expenses they paid
  Should Pay = sum of their share_amounts
  Balance = Total Paid - Should Pay
  
  If Balance > 0: They should receive money
  If Balance < 0: They should pay money
  If Balance ≈ 0: Settled
```

### Expense Splitting
```
When adding expense:
  Amount = 100, Selected Members = 3
  Share per member = 100 / 3 ≈ 33.33
  Create 3 records in trip_expense_shares with this amount
```

## UI/UX Components

### Design System
- **Primary Color**: `#2196F3` (Blue)
- **Success**: `#4CAF50` (Green)
- **Warning**: `#FF9800` (Orange)
- **Error**: `#F44336` (Red)
- **Background**: `#f5f5f5` (Light gray)
- **Surface**: `#fff` (White)
- **Text**: `#000` (Black), `#666` (Gray), `#999` (Light gray)

### Common Patterns
```
Card Layout
├─ Header section
├─ Content section
├─ Footer/action section
└─ Shadow + border radius

Modal Layout
├─ Header (close button + title)
├─ ScrollView content
├─ Form inputs
└─ Submit button

List Item
├─ Left: Icon/Avatar
├─ Middle: Text content
├─ Right: Action/Status
└─ Swipe actions (optional)
```

## Performance Considerations

1. **Database Queries**
   - Use `useFocusEffect` to refresh data
   - Query only needed data (use WHERE clauses)
   - Index frequently queried fields

2. **Rendering**
   - Use `FlatList` for long lists (virtualization)
   - Memoize components if needed
   - Avoid inline styles in loops

3. **State**
   - Keep state local to screens
   - Don't store entire DB in state
   - Re-query on important changes

## Error Handling

### Database Errors
```javascript
try {
  const data = await db.query(...);
} catch (error) {
  console.error('DB Error:', error);
  Alert.alert('Error', 'Failed to load data');
}
```

### Validation
- Empty field checks
- Type validation
- Required fields enforcement
- User alerts for all errors

## Testing Scenarios

### Test 1: Basic Expense Tracking
1. Add 5 expenses in different categories
2. Check monthly total is correct
3. Verify category breakdown
4. Delete one expense, verify total updates

### Test 2: Simple Trip Split
1. Create trip with 2 members
2. Add expense (100) paid by member 1
3. Select both members for split
4. Check: Member 1 owes -50, Member 2 owes +50

### Test 3: Complex Trip
1. Create trip with 4 members
2. Add 3 different bills with different payers
3. Exclude one member from some bills
4. Verify settlements are calculated correctly

### Test 4: Data Persistence
1. Add data
2. Close app completely
3. Reopen app
4. Verify all data is still there

## Future Enhancements

Potential improvements (not implemented):
- PDF export of reports
- Email settlements summary
- Photo receipts attachment
- Recurring expenses
- Multi-currency conversion
- Cloud backup
- Social sharing
- Push notifications
- Dark mode customization

## Deployment Checklist

- [ ] Test on real Android and iOS devices
- [ ] Verify all 5 screens work
- [ ] Test all CRUD operations
- [ ] Check data persists across restarts
- [ ] Verify offline functionality
- [ ] Test with different screen sizes
- [ ] Clean up console.log statements
- [ ] Update version in app.json
- [ ] Build for distribution if needed

---

**Last Updated**: December 2, 2025  
**Version**: 1.0.0  
**Status**: ✅ Ready for use
