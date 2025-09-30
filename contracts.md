# AS International - Business Transaction Management System
## API Contracts & Backend Implementation Protocol

### 1. API Endpoints Structure

#### Authentication APIs
```
POST /api/auth/login
POST /api/auth/logout  
GET  /api/auth/me
```

#### User Management APIs
```
GET    /api/users              # Get all users
POST   /api/users              # Register new user
GET    /api/users/:id          # Get specific user
PUT    /api/users/:id          # Update user
DELETE /api/users/:id          # Delete user
```

#### Seller Management APIs
```
GET    /api/sellers/transactions      # Get seller transactions
POST   /api/sellers/transactions      # Create seller transaction
PUT    /api/sellers/transactions/:id  # Update seller transaction
DELETE /api/sellers/transactions/:id  # Delete seller transaction

GET    /api/sellers/payments          # Get seller payments
POST   /api/sellers/payments          # Create seller payment
PUT    /api/sellers/payments/:id      # Update seller payment
DELETE /api/sellers/payments/:id      # Delete seller payment

GET    /api/sellers/dashboard         # Get seller summary data
```

#### Buyer Management APIs
```
GET    /api/buyers/transactions       # Get buyer transactions
POST   /api/buyers/transactions       # Create buyer transaction
PUT    /api/buyers/transactions/:id   # Update buyer transaction
DELETE /api/buyers/transactions/:id   # Delete buyer transaction

GET    /api/buyers/payments           # Get buyer payments
POST   /api/buyers/payments           # Create buyer payment
PUT    /api/buyers/payments/:id       # Update buyer payment
DELETE /api/buyers/payments/:id       # Delete buyer payment

GET    /api/buyers/dashboard          # Get buyer summary data
```

#### Lender Management APIs
```
GET    /api/lenders/transactions      # Get lender transactions
POST   /api/lenders/transactions      # Create lender transaction
PUT    /api/lenders/transactions/:id  # Update lender transaction
DELETE /api/lenders/transactions/:id  # Delete lender transaction

GET    /api/lenders/payments          # Get lender payments
POST   /api/lenders/payments          # Create lender payment
PUT    /api/lenders/payments/:id      # Update lender payment
DELETE /api/lenders/payments/:id      # Delete lender payment

GET    /api/lenders/investments       # Get investment transactions
POST   /api/lenders/investments       # Create investment transaction
PUT    /api/lenders/investments/:id   # Update investment transaction
DELETE /api/lenders/investments/:id   # Delete investment transaction

GET    /api/lenders/summary           # Get lender summary data
```

#### Borrower Management APIs
```
GET    /api/borrowers/transactions    # Get borrower transactions
POST   /api/borrowers/transactions    # Create borrower transaction
PUT    /api/borrowers/transactions/:id # Update borrower transaction
DELETE /api/borrowers/transactions/:id # Delete borrower transaction

GET    /api/borrowers/payments        # Get borrower payments
POST   /api/borrowers/payments        # Create borrower payment
PUT    /api/borrowers/payments/:id    # Update borrower payment
DELETE /api/borrowers/payments/:id    # Delete borrower payment

GET    /api/borrowers/summary         # Get borrower summary data
```

#### Tanning Management APIs
```
GET    /api/tanners/transactions      # Get tanning transactions
POST   /api/tanners/transactions      # Create tanning transaction
PUT    /api/tanners/transactions/:id  # Update tanning transaction
DELETE /api/tanners/transactions/:id  # Delete tanning transaction

GET    /api/tanners/payments          # Get tanning payments
POST   /api/tanners/payments          # Create tanning payment
PUT    /api/tanners/payments/:id      # Update tanning payment
DELETE /api/tanners/payments/:id      # Delete tanning payment

GET    /api/tanners/summary           # Get tanner summary data
```

#### Expense Management APIs
```
GET    /api/expenses/closed           # Get closed expenses
POST   /api/expenses/closed           # Create closed expense
PUT    /api/expenses/closed/:id       # Update closed expense
DELETE /api/expenses/closed/:id       # Delete closed expense

GET    /api/expenses/open             # Get open expenses
POST   /api/expenses/open             # Create open expense
PUT    /api/expenses/open/:id         # Update open expense
DELETE /api/expenses/open/:id         # Delete open expense
POST   /api/expenses/open/:id/finalize # Finalize open expense

POST   /api/expenses/upload           # Upload expense receipt
```

#### Analytics & Reports APIs
```
GET    /api/analytics/financial       # Financial overview
GET    /api/analytics/expenses        # Expense analytics
GET    /api/analytics/purchases       # Purchase analytics
GET    /api/reports/pdf/:type/:id     # Generate PDF reports
```

### 2. Database Schema (MongoDB Collections)

#### Users Collection
```javascript
{
  _id: ObjectId,
  userId: String, // login username
  password: String, // hashed
  firstName: String,
  lastName: String,
  role: String, // Admin, Seller, Buyer, etc.
  phone: String,
  email: String,
  address: String,
  dateOfBirth: Date,
  accountNumber: String,
  ifscCode: String,
  createdOn: Date,
  updatedOn: Date
}
```

#### Seller Transactions Collection
```javascript
{
  _id: ObjectId,
  logId: String, // T202501151200001
  sellerId: String,
  sellerName: String,
  sellerPhone: String,
  type: String, // Raw, Blue, Finish
  quantity: Number,
  description: String, // {A: 60, K: 40} or Foot: 25.5
  price: Number,
  leatherSource: String,
  purchaseDate: Date,
  loggedBy: String,
  loggedOn: Date,
  updatedOn: Date
}
```

#### Seller Payments Collection
```javascript
{
  _id: ObjectId,
  logId: String, // SP202501151200001
  sellerId: String,
  sellerName: String,
  paymentMade: Number,
  date: Date,
  leatherType: String,
  assocMonth: Date,
  loggedBy: String,
  loggedOn: Date,
  updatedOn: Date
}
```

#### Similar collections for Buyers, Lenders, Borrowers, Tanners with appropriate fields

#### Expenses Collections
```javascript
// Closed Expenses
{
  _id: ObjectId,
  logId: String, // EX202501151200001
  category: String,
  amount: Number,
  date: Date,
  assocMonth: Date,
  commentary: String,
  receiptPath: String,
  loggedBy: String,
  loggedOn: Date,
  updatedOn: Date
}

// Open Expenses
{
  _id: ObjectId,
  logId: String, // OE202501151200001
  category: String,
  amount: Number,
  date: Date,
  commentary: String,
  receiptPath: String,
  status: String, // Open, Finalized
  finalizedOn: Date,
  loggedBy: String,
  loggedOn: Date,
  updatedOn: Date
}
```

### 3. Mock Data to Replace

#### Frontend Mock Files to Replace:
- `mockUsers` → API: GET /api/users
- `mockSellerTransactions` → API: GET /api/sellers/transactions
- `mockSellerPayments` → API: GET /api/sellers/payments
- `mockBuyerTransactions` → API: GET /api/buyers/transactions
- `mockBuyerPayments` → API: GET /api/buyers/payments
- `mockLenderTransactions` → API: GET /api/lenders/transactions
- `mockLenderPayments` → API: GET /api/lenders/payments
- `mockExpenses` → API: GET /api/expenses/closed
- `mockOpenExpenses` → API: GET /api/expenses/open

#### Frontend Functions to Update:
- `calculateSellerSummary()` → API: GET /api/sellers/dashboard
- `calculateBuyerSummary()` → API: GET /api/buyers/dashboard
- `calculateLenderSummary()` → API: GET /api/lenders/summary
- `calculateFinancialOverview()` → API: GET /api/analytics/financial

### 4. Backend Implementation Plan

#### Phase 1: Core Setup
1. Setup MongoDB connection with environment variables
2. Create JWT authentication middleware
3. Setup file upload middleware for receipts
4. Create basic CRUD operations for all entities

#### Phase 2: Business Logic
1. Implement Indian number formatting on backend
2. Create summary calculation functions
3. Add validation for category breakdowns (Raw leather A+K = quantity)
4. Implement associated month calculations

#### Phase 3: Advanced Features
1. PDF generation using libraries like puppeteer or jsPDF
2. File upload handling for expense receipts
3. Analytics calculations and caching
4. Google Sheets integration (if required)

#### Phase 4: Integration
1. Replace all frontend mock data with API calls
2. Update form submissions to use backend APIs
3. Implement error handling and loading states
4. Add authentication guards and role-based access

### 5. Frontend Integration Changes Required

#### Authentication Context Updates:
```javascript
// Add to AuthContext
const login = async (credentials) => {
  const response = await axios.post(`${API}/auth/login`, credentials);
  setUser(response.data.user);
  localStorage.setItem('token', response.data.token);
};
```

#### API Service Layer:
Create `services/api.js` to handle all API calls:
```javascript
export const sellerApi = {
  getTransactions: () => axios.get(`${API}/sellers/transactions`),
  createTransaction: (data) => axios.post(`${API}/sellers/transactions`, data),
  updateTransaction: (id, data) => axios.put(`${API}/sellers/transactions/${id}`, data),
  // ... etc
};
```

#### Form Updates:
Replace form submission logic in all transaction and payment forms to use API calls instead of local state updates.

### 6. Error Handling Protocol

#### Backend Error Responses:
```javascript
{
  success: false,
  error: "Error message",
  code: "ERROR_CODE",
  details: {} // Optional additional details
}
```

#### Frontend Error Handling:
- Display user-friendly error messages
- Handle network errors gracefully
- Show loading states during API calls
- Validate forms before submission

### 7. File Upload Strategy

#### Receipt Upload Implementation:
1. Backend: Use multer middleware for file handling
2. Store files in `/uploads` directory with unique names
3. Store file paths in database
4. Frontend: Use FormData for file uploads

### 8. PDF Generation Requirements

#### PDF Types to Generate:
1. User statement PDFs (by user type and date range)
2. Transaction summary PDFs
3. Financial overview reports
4. Monthly summary reports

### 9. Google Sheets Integration (Future)

#### Integration Points:
1. Real-time data sync with Google Sheets
2. Backup data export to sheets
3. Import data from sheets for migration

This protocol ensures systematic replacement of mock data with fully functional backend APIs while maintaining the existing UI/UX experience.