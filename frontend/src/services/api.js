import axios from 'axios';

// Get backend URL from environment
const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },
  
  logout: async () => {
    const response = await api.post('/api/auth/logout');
    return response.data;
  },
  
  getCurrentUser: async (userId) => {
    const response = await api.get(`/api/auth/me?userId=${userId}`);
    return response.data;
  }
};

// User Management API
export const userAPI = {
  getAllUsers: async () => {
    const response = await api.get('/api/users');
    return response.data;
  },
  
  createUser: async (userData) => {
    const response = await api.post('/api/users', userData);
    return response.data;
  },
  
  getUser: async (userId) => {
    const response = await api.get(`/api/users/${userId}`);
    return response.data;
  },
  
  updateUser: async (userId, userData) => {
    const response = await api.put(`/api/users/${userId}`, userData);
    return response.data;
  },
  
  deleteUser: async (userId) => {
    const response = await api.delete(`/api/users/${userId}`);
    return response.data;
  }
};

// Seller Management API
export const sellerAPI = {
  getTransactions: async () => {
    const response = await api.get('/api/sellers/transactions');
    return response.data;
  },
  
  createTransaction: async (transactionData) => {
    const response = await api.post('/api/sellers/transactions', transactionData);
    return response.data;
  },
  
  updateTransaction: async (transactionId, transactionData) => {
    const response = await api.put(`/api/sellers/transactions/${transactionId}`, transactionData);
    return response.data;
  },
  
  deleteTransaction: async (transactionId) => {
    const response = await api.delete(`/api/sellers/transactions/${transactionId}`);
    return response.data;
  },
  
  getPayments: async () => {
    const response = await api.get('/api/sellers/payments');
    return response.data;
  },
  
  createPayment: async (paymentData) => {
    const response = await api.post('/api/sellers/payments', paymentData);
    return response.data;
  },
  
  updatePayment: async (paymentId, paymentData) => {
    const response = await api.put(`/api/sellers/payments/${paymentId}`, paymentData);
    return response.data;
  },
  
  deletePayment: async (paymentId) => {
    const response = await api.delete(`/api/sellers/payments/${paymentId}`);
    return response.data;
  },
  
  getDashboard: async () => {
    const response = await api.get('/api/sellers/dashboard');
    return response.data;
  },
  
  getDetailedStatement: async (sellerName) => {
    const response = await api.get(`/api/sellers/statement/${encodeURIComponent(sellerName)}`);
    return response.data;
  }
};

// Buyer Management API
export const buyerAPI = {
  getTransactions: async () => {
    const response = await api.get('/api/buyers/transactions');
    return response.data;
  },
  
  createTransaction: async (transactionData) => {
    const response = await api.post('/api/buyers/transactions', transactionData);
    return response.data;
  },
  
  updateTransaction: async (transactionId, transactionData) => {
    const response = await api.put(`/api/buyers/transactions/${transactionId}`, transactionData);
    return response.data;
  },
  
  deleteTransaction: async (transactionId) => {
    const response = await api.delete(`/api/buyers/transactions/${transactionId}`);
    return response.data;
  },
  
  getPayments: async () => {
    const response = await api.get('/api/buyers/payments');
    return response.data;
  },
  
  createPayment: async (paymentData) => {
    const response = await api.post('/api/buyers/payments', paymentData);
    return response.data;
  },
  
  updatePayment: async (paymentId, paymentData) => {
    const response = await api.put(`/api/buyers/payments/${paymentId}`, paymentData);
    return response.data;
  },
  
  deletePayment: async (paymentId) => {
    const response = await api.delete(`/api/buyers/payments/${paymentId}`);
    return response.data;
  },
  
  getDashboard: async () => {
    const response = await api.get('/api/buyers/dashboard');
    return response.data;
  },
  
  getDetailedStatement: async (buyerName) => {
    const response = await api.get(`/api/buyers/statement/${encodeURIComponent(buyerName)}`);
    return response.data;
  }
};

// Lender Management API
export const lenderAPI = {
  getTransactions: async () => {
    const response = await api.get('/api/lenders/transactions');
    return response.data;
  },
  
  createTransaction: async (transactionData) => {
    const response = await api.post('/api/lenders/transactions', transactionData);
    return response.data;
  },
  
  getPayments: async () => {
    const response = await api.get('/api/lenders/payments');
    return response.data;
  },
  
  createPayment: async (paymentData) => {
    const response = await api.post('/api/lenders/payments', paymentData);
    return response.data;
  },
  
  getInvestments: async () => {
    const response = await api.get('/api/lenders/investments');
    return response.data;
  },
  
  createInvestment: async (investmentData) => {
    const response = await api.post('/api/lenders/investments', investmentData);
    return response.data;
  },
  
  getSummary: async () => {
    const response = await api.get('/api/lenders/summary');
    return response.data;
  }
};

// Borrower Management API
export const borrowerAPI = {
  getTransactions: async () => {
    const response = await api.get('/api/borrowers/transactions');
    return response.data;
  },
  
  createTransaction: async (transactionData) => {
    const response = await api.post('/api/borrowers/transactions', transactionData);
    return response.data;
  },
  
  getPayments: async () => {
    const response = await api.get('/api/borrowers/payments');
    return response.data;
  },
  
  createPayment: async (paymentData) => {
    const response = await api.post('/api/borrowers/payments', paymentData);
    return response.data;
  },
  
  getSummary: async () => {
    const response = await api.get('/api/borrowers/summary');
    return response.data;
  }
};

// Tanner Management API
export const tannerAPI = {
  getTransactions: async () => {
    const response = await api.get('/api/tanners/transactions');
    return response.data;
  },
  
  createTransaction: async (transactionData) => {
    const response = await api.post('/api/tanners/transactions', transactionData);
    return response.data;
  },
  
  getPayments: async () => {
    const response = await api.get('/api/tanners/payments');
    return response.data;
  },
  
  createPayment: async (paymentData) => {
    const response = await api.post('/api/tanners/payments', paymentData);
    return response.data;
  },
  
  getSummary: async () => {
    const response = await api.get('/api/tanners/summary');
    return response.data;
  }
};

// Expense Management API
export const expenseAPI = {
  getAllExpenses: async (status = null) => {
    const params = status ? `?status=${status}` : '';
    const response = await api.get(`/api/expenses${params}`);
    return response.data;
  },
  
  getClosedExpenses: async () => {
    const response = await api.get('/api/expenses/closed');
    return response.data;
  },
  
  createClosedExpense: async (expenseData) => {
    const response = await api.post('/api/expenses/closed', expenseData);
    return response.data;
  },
  
  updateClosedExpense: async (expenseId, expenseData) => {
    const response = await api.put(`/api/expenses/closed/${expenseId}`, expenseData);
    return response.data;
  },
  
  deleteClosedExpense: async (expenseId) => {
    const response = await api.delete(`/api/expenses/closed/${expenseId}`);
    return response.data;
  },
  
  getOpenExpenses: async () => {
    const response = await api.get('/api/expenses/open');
    return response.data;
  },
  
  createOpenExpense: async (expenseData) => {
    const response = await api.post('/api/expenses/open', expenseData);
    return response.data;
  },
  
  updateOpenExpense: async (expenseId, expenseData) => {
    const response = await api.put(`/api/expenses/open/${expenseId}`, expenseData);
    return response.data;
  },
  
  deleteOpenExpense: async (expenseId) => {
    const response = await api.delete(`/api/expenses/open/${expenseId}`);
    return response.data;
  },
  
  finalizeOpenExpense: async (expenseId) => {
    const response = await api.post(`/api/expenses/open/${expenseId}/finalize`);
    return response.data;
  },
  
  uploadReceipt: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/api/expenses/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};

// Analytics API
export const analyticsAPI = {
  getFinancialOverview: async () => {
    const response = await api.get('/api/analytics/financial');
    return response.data;
  },
  
  getExpenseAnalytics: async () => {
    const response = await api.get('/api/analytics/expenses');
    return response.data;
  },
  
  getPurchaseAnalytics: async () => {
    const response = await api.get('/api/analytics/purchases');
    return response.data;
  },
  
  getMonthlyAnalytics: async (year, month) => {
    const response = await api.get(`/api/analytics/monthly/${year}/${month}`);
    return response.data;
  }
};

// Health Check API
export const healthAPI = {
  checkHealth: async () => {
    const response = await api.get('/api/health');
    return response.data;
  },
  
  checkStatus: async () => {
    const response = await api.get('/api/');
    return response.data;
  }
};

// Indian number formatting (keep from mockData for consistency)
export const formatIndian = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '₹0.00';
  const number = parseFloat(num);
  const x = number.toFixed(2).split('.');
  const lastThree = x[0].slice(-3);
  const otherNumbers = x[0].slice(0, -3);
  const result = otherNumbers !== '' ? otherNumbers.replace(/\d(?=(\d{2})+$)/g, '$&,') + ',' + lastThree : lastThree;
  return '₹' + result + '.' + x[1];
};

export default api;