import React, { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from './Sidebar';
import SellerDashboard from './pages/SellerDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import LenderSummary from './pages/LenderSummary';
import BorrowerSummary from './pages/BorrowerSummary';
import TannerSummary from './pages/TannerSummary';
import FinancialOverview from './pages/FinancialOverview';
import SellerTransactions from './pages/SellerTransactions';
import PendingSellerTransactions from './pages/PendingSellerTransactions';
import SellerPayment from './pages/SellerPayment';
import BuyerTransactions from './pages/BuyerTransactions';
import BuyerPayment from './pages/BuyerPayment';
import ClosedExpenses from './pages/ClosedExpenses';
import OpenExpenses from './pages/OpenExpenses';
import RegisterUsers from './pages/RegisterUsers';
import DatabaseAdmin from './pages/DatabaseAdmin';
import ExpensesAnalytics from './pages/ExpensesAnalytics';
import PurchaseAnalytics from './pages/PurchaseAnalytics';
import BuyerPurchaseAnalytics from './pages/BuyerPurchaseAnalytics';
import BuyerPaymentTracking from './pages/BuyerPaymentTracking';
import SellerPaymentTracking from './pages/SellerPaymentTracking';
import MonthlyAnalytics from './pages/MonthlyAnalytics';
import LenderTransactions from './pages/LenderTransactions';
import LenderPayments from './pages/LenderPayments';
import InvestmentTransactions from './pages/InvestmentTransactions';
import BorrowerTransactions from './pages/BorrowerTransactions';
import BorrowerPayments from './pages/BorrowerPayments';
import TanningTransactions from './pages/TanningTransactions';
import TanningPayments from './pages/TanningPayments';

const DashboardLayout = ({ user }) => {
  const { logout } = useAuth();
  const [currentTab, setCurrentTab] = useState('seller_dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [currentTab]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderCurrentPage = () => {
    switch (currentTab) {
      case 'seller_dashboard':
        return <SellerDashboard />;
      case 'buyer_dashboard':
        return <BuyerDashboard />;
      case 'lender_summary':
        return <LenderSummary />;
      case 'borrower_summary':
        return <BorrowerSummary />;
      case 'tanner_summary':
        return <TannerSummary />;
      case 'financial_overview':
        return <FinancialOverview />;
      case 'seller_transactions':
        return <SellerTransactions />;
      case 'pending_seller_transactions':
        return <PendingSellerTransactions />;
      case 'seller_payment':
        return <SellerPayment />;
      case 'buyer_transactions':
        return <BuyerTransactions />;
      case 'buyer_payment':
        return <BuyerPayment />;
      case 'closed_expenses':
        return <ClosedExpenses />;
      case 'open_expenses':
        return <OpenExpenses />;
      case 'register':
        return <RegisterUsers />;
      case 'database_admin':
        return <DatabaseAdmin />;
      case 'expenses_analytics':
        return <ExpensesAnalytics />;
      case 'purchase_analytics':
        return <PurchaseAnalytics />;
      case 'lender_transactions':
        return <LenderTransactions />;
      case 'lender_payments':
        return <LenderPayments />;
      case 'investment_transactions':
        return <InvestmentTransactions />;
      case 'borrower_transactions':
        return <BorrowerTransactions />;
      case 'borrower_payments':
        return <BorrowerPayments />;
      case 'tanning_transactions':
        return <TanningTransactions />;
      case 'tanning_payments':
        return <TanningPayments />;
      case 'buyer_purchase_analytics':
        return <BuyerPurchaseAnalytics />;
      case 'buyer_payment_tracking':
        return <BuyerPaymentTracking />;
      case 'seller_payment_tracking':
        return <SellerPaymentTracking />;
      case 'monthly_analytics':
        return <MonthlyAnalytics />;
      default:
        return <SellerDashboard />;
    }
  };

  const getPageTitle = () => {
    const titles = {
      'seller_dashboard': 'Seller Dashboard',
      'buyer_dashboard': 'Buyer Dashboard',
      'lender_summary': 'Lender Summary',
      'borrower_summary': 'Borrower Summary',
      'tanner_summary': 'Tanner Summary',
      'financial_overview': 'Financial Overview',
      'seller_transactions': 'Seller Purchase',
      'pending_seller_transactions': 'Pending Seller Purchase',
      'seller_payment': 'Seller Payments',
      'buyer_transactions': 'Buyer Purchase',
      'buyer_payment': 'Buyer Payments',
      'closed_expenses': 'Closed Expenses',
      'open_expenses': 'Open Expenses',
      'register': 'Register Users',
      'database_admin': 'Database Administration',
      'expenses_analytics': 'Expenses Analytics',
      'purchase_analytics': 'Seller Purchase Analytics',
      'lender_transactions': 'Money Lent',
      'lender_payments': 'Lender Payments',
      'investment_transactions': 'Investment Transactions',
      'borrower_transactions': 'Money Borrowed',
      'borrower_payments': 'Borrower Payments',
      'tanning_transactions': 'Tanning Transactions',
      'tanning_payments': 'Tanning Payments',
      'buyer_purchase_analytics': 'Buyer Purchase Analytics',
      'buyer_payment_tracking': 'Buyer Payment Tracking',
      'seller_payment_tracking': 'Seller Payment Tracking',
      'monthly_analytics': 'Monthly Analytics'
    };
    return titles[currentTab] || 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 h-14 bg-slate-800 text-white z-30 shadow-lg">
        <div className="flex items-center justify-between h-full px-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-md hover:bg-slate-700 transition-colors lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-md hover:bg-slate-700 transition-colors hidden lg:block"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">AS International</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-slate-300">
              Welcome, {user.firstName} {user.lastName} ({user.role})
            </span>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex pt-14">
        {/* Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          onLogout={logout}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          userRole={user.role}
        />

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : ''}`}>
          <div className="p-6">
            {/* Page Header */}
            <div className="mb-6">
              <nav className="text-sm text-slate-600 mb-2">
                Dashboard / {getPageTitle()}
              </nav>
              <h2 className="text-2xl font-bold text-slate-800">{getPageTitle()}</h2>
            </div>

            {/* Page Content */}
            <div className="space-y-6">
              {renderCurrentPage()}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;