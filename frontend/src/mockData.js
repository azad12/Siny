// Mock data for the business transaction management system

// Indian number formatting function
export const formatIndian = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '₹0.00';
  const number = parseFloat(num);
  const x = number.toFixed(2).split('.');
  const lastThree = x[0].slice(-3);
  const otherNumbers = x[0].slice(0, -3);
  const result = otherNumbers !== '' ? otherNumbers.replace(/\d(?=(\d{2})+$)/g, '$&,') + ',' + lastThree : lastThree;
  return '₹' + result + '.' + x[1];
};

// Generate unique IDs
export const generateLogId = (prefix = 'T') => {
  return prefix + new Date().getTime() + Math.floor(Math.random() * 100).toString().padStart(2, '0');
};

// Mock Users Data
export const mockUsers = [
  {
    id: 'A202501151200001',
    userId: 'admin_user',
    password: 'admin123',
    firstName: 'John',
    lastName: 'Admin',
    role: 'Admin',
    phone: '9876543210',
    email: 'admin@company.com',
    address: 'Main Street, City, State',
    createdOn: '2025-01-15 12:00:00'
  },
  {
    id: 'S202501151200002',
    userId: 'seller_1',
    password: 'seller123',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    role: 'Seller',
    phone: '9876543211',
    email: 'rajesh@gmail.com',
    address: 'Leather Market, Siwan, Bihar',
    createdOn: '2025-01-15 12:00:00'
  },
  {
    id: 'B202501151200003',
    userId: 'buyer_1',
    password: 'buyer123',
    firstName: 'Amit',
    lastName: 'Shah',
    role: 'Buyer',
    phone: '9876543212',
    email: 'amit@gmail.com',
    address: 'Industrial Area, Kolkata, West Bengal',
    createdOn: '2025-01-15 12:00:00'
  },
  {
    id: 'L202501151200004',
    userId: 'lender_1',
    password: 'lender123',
    firstName: 'Suresh',
    lastName: 'Jain',
    role: 'Lender',
    phone: '9876543213',
    email: 'suresh@gmail.com',
    address: 'Business District, Mumbai, Maharashtra',
    createdOn: '2025-01-15 12:00:00'
  }
];

// Mock Seller Transactions
export const mockSellerTransactions = [
  {
    logId: 'T202501151200001',
    sellerId: 'S202501151200002',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    type: 'Raw',
    quantity: 100,
    description: '{A: 60, K: 40}',
    price: 150000,
    leatherSource: 'Siwan Merchant',
    purchaseDate: '2025-01-10',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  },
  {
    logId: 'T202501151200002',
    sellerId: 'S202501151200002',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    type: 'Blue',
    quantity: 50,
    description: 'Foot: 25.5',
    price: 75000,
    leatherSource: 'Kolkata Merchant',
    purchaseDate: '2025-01-12',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  }
];

// Mock Seller Payments
export const mockSellerPayments = [
  {
    logId: 'SP202501151200001',
    sellerId: 'S202501151200002',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    paymentMade: 50000,
    date: '2025-01-14',
    leatherType: 'Raw',
    assocMonth: '2025-01-01',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  }
];

// Mock Buyer Transactions
export const mockBuyerTransactions = [
  {
    logId: 'BP202501151200001',
    buyerId: 'B202501151200003',
    firstName: 'Amit',
    lastName: 'Shah',
    type: 'Blue',
    quantity: 30,
    description: 'Foot: 15.5',
    price: 90000,
    saleDate: '2025-01-13',
    paymentDueDate: '2025-02-13',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  }
];

// Mock Buyer Payments
export const mockBuyerPayments = [
  {
    logId: 'BPP202501151200001',
    buyerId: 'B202501151200003',
    firstName: 'Amit',
    lastName: 'Shah',
    paymentMade: 40000,
    date: '2025-01-14',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  }
];

// Mock Lender Transactions
export const mockLenderTransactions = [
  {
    logId: 'LT202501151200001',
    lenderId: 'L202501151200004',
    firstName: 'Suresh',
    lastName: 'Jain',
    amountLent: 200000,
    date: '2025-01-10',
    comment: 'Business loan for raw material',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  }
];

// Mock Lender Payments
export const mockLenderPayments = [
  {
    logId: 'LP202501151200001',
    lenderId: 'L202501151200004',
    firstName: 'Suresh',
    lastName: 'Jain',
    paymentMade: 50000,
    date: '2025-01-14',
    assocMonth: '2025-01-01',
    comment: 'Partial repayment',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  }
];

// Mock Expenses (Closed)
export const mockExpenses = [
  {
    logId: 'EX202501151200001',
    category: 'Leather Tanning',
    amount: 25000,
    date: '2025-01-12',
    assocMonth: '2025-01-01',
    commentary: 'Tanning charges for raw leather batch',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  },
  {
    logId: 'EX202501151200002',
    category: 'Transportation',
    amount: 5000,
    date: '2025-01-13',
    assocMonth: '2025-01-01',
    commentary: 'Delivery from Siwan to Kolkata',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  }
];

// Mock Open Expenses
export const mockOpenExpenses = [
  {
    logId: 'OE202501151200001',
    category: 'Electricity Bill',
    amount: 15000,
    date: '2025-01-15',
    commentary: 'Monthly electricity bill',
    loggedBy: 'John Admin',
    loggedOn: '2025-01-15 12:00:00'
  }
];

// Leather Sources
export const leatherSources = [
  'Siwan Merchant',
  'Kolkata Merchant',
  'Siwan Dehat',
  'Siwan Local Chik',
  'Siwan Godown'
];

// Expense Categories
export const expenseCategories = [
  'Leather Tanning',
  'Leather Measuring',
  'Leather Setting',
  'Leather Transportation',
  'Leather Processing Material',
  'Leather Commission',
  'Travel Expense',
  'Electricity Bill',
  'Ammi Medicine',
  'Labor Cost',
  'Salary',
  'Snacks',
  'School Expense',
  'Meat Expense',
  'Grocery Expense',
  'Vehicle EMI',
  'Scorpio Expense',
  'Diesel/Petrol Expense',
  'Other Home Expense',
  'Other Company Expense'
];

// Helper functions for calculations
export const calculateSellerSummary = () => {
  const totalTransactions = mockSellerTransactions.reduce((sum, t) => sum + t.price, 0);
  const totalPayments = mockSellerPayments.reduce((sum, p) => sum + p.paymentMade, 0);
  const remainingPayment = totalTransactions - totalPayments;
  
  return {
    totalTransactions,
    totalPayments,
    remainingPayment
  };
};

export const calculateBuyerSummary = () => {
  const totalTransactions = mockBuyerTransactions.reduce((sum, t) => sum + t.price, 0);
  const totalPayments = mockBuyerPayments.reduce((sum, p) => sum + p.paymentMade, 0);
  const remainingPayment = totalTransactions - totalPayments;
  
  return {
    totalTransactions,
    totalPayments,
    remainingPayment
  };
};

export const calculateLenderSummary = () => {
  const totalLent = mockLenderTransactions.reduce((sum, t) => sum + t.amountLent, 0);
  const totalPayments = mockLenderPayments.reduce((sum, p) => sum + p.paymentMade, 0);
  const remaining = totalLent - totalPayments;
  
  return {
    totalLent,
    totalPayments,
    remaining
  };
};

export const calculateFinancialOverview = () => {
  const sellerSummary = calculateSellerSummary();
  const buyerSummary = calculateBuyerSummary();
  const lenderSummary = calculateLenderSummary();
  const totalExpenses = mockExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalOpenExpenses = mockOpenExpenses.reduce((sum, e) => sum + e.amount, 0);
  
  return {
    // Cash in Hand
    buyerRevenue: buyerSummary.totalTransactions,
    sellerPayments: sellerSummary.totalPayments,
    expenses: totalExpenses,
    lenderRemaining: lenderSummary.remaining,
    
    // Outstanding on Paper
    buyerRemaining: buyerSummary.remainingPayment,
    sellerRemaining: sellerSummary.remainingPayment,
    openExpenses: totalOpenExpenses,
    
    // Calculated values
    remainingCash: buyerSummary.totalTransactions - sellerSummary.totalPayments - totalExpenses - lenderSummary.remaining,
    netOutstanding: buyerSummary.remainingPayment - sellerSummary.remainingPayment - totalOpenExpenses
  };
};