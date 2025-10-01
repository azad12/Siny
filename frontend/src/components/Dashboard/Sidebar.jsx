import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  ShoppingCart, 
  Users, 
  DollarSign, 
  Wallet, 
  Receipt, 
  UserPlus, 
  Database,
  PieChart,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Building2,
  Handshake,
  TrendingUp,
  CreditCard,
  FileText,
  Settings,
  TrendingDown
} from 'lucide-react';

const MenuItem = ({ 
  icon: Icon, 
  label, 
  isActive, 
  onClick, 
  children, 
  isExpanded, 
  hasChildren,
  level = 0 
}) => {
  const [localExpanded, setLocalExpanded] = useState(false);

  useEffect(() => {
    setLocalExpanded(isExpanded);
  }, [isExpanded]);

  const handleClick = () => {
    if (hasChildren) {
      setLocalExpanded(!localExpanded);
    }
    onClick();
  };

  const paddingLeft = level === 0 ? 'pl-4' : 'pl-8';

  return (
    <div>
      <button
        onClick={handleClick}
        className={`w-full flex items-center justify-between ${paddingLeft} pr-4 py-3 text-left transition-colors duration-200 ${
          isActive 
            ? 'bg-teal-600 text-white font-semibold shadow-sm' 
            : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }`}
      >
        <div className="flex items-center space-x-3">
          <Icon className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium truncate">{label}</span>
        </div>
        {hasChildren && (
          <div className="flex-shrink-0">
            {localExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </div>
        )}
      </button>
      
      {hasChildren && localExpanded && (
        <div className="bg-slate-800">
          {children}
        </div>
      )}
    </div>
  );
};

const Sidebar = ({ currentTab, onTabChange, onLogout, isOpen, onToggle, userRole }) => {
  const [expandedMenus, setExpandedMenus] = useState({
    dashboard: true,
    seller_management: false,
    buyer_management: false,
    lender_management: false,
    borrower_management: false,
    tanning_management: false,
    expenses_management: false,
    analytics: false
  });

  const toggleMenu = (menuKey) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  const handleItemClick = (tabName, menuKey = null) => {
    onTabChange(tabName);
    if (menuKey) {
      setExpandedMenus(prev => ({
        ...prev,
        [menuKey]: true
      }));
    }
    // Close sidebar on mobile after selection
    if (window.innerWidth < 768) {
      onToggle();
    }
  };

  const isAdmin = userRole === 'Admin';

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full w-64 bg-slate-900 transform transition-transform duration-300 z-50 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 lg:static lg:z-auto`}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">Admin Panel</h2>
          <button
            onClick={onToggle}
            className="p-1 text-slate-400 hover:text-white lg:hidden"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto">
          <div className="py-2">
            
            {/* Dashboard */}
            <MenuItem
              icon={BarChart3}
              label="Dashboard"
              hasChildren={true}
              isExpanded={expandedMenus.dashboard}
              onClick={() => toggleMenu('dashboard')}
            >
              <MenuItem
                icon={Building2}
                label="Seller Dashboard"
                level={1}
                isActive={currentTab === 'seller_dashboard'}
                onClick={() => handleItemClick('seller_dashboard', 'dashboard')}
              />
              <MenuItem
                icon={ShoppingCart}
                label="Buyer Dashboard"
                level={1}
                isActive={currentTab === 'buyer_dashboard'}
                onClick={() => handleItemClick('buyer_dashboard', 'dashboard')}
              />
              <MenuItem
                icon={DollarSign}
                label="Lender Summary"
                level={1}
                isActive={currentTab === 'lender_summary'}
                onClick={() => handleItemClick('lender_summary', 'dashboard')}
              />
              <MenuItem
                icon={Wallet}
                label="Borrower Summary"
                level={1}
                isActive={currentTab === 'borrower_summary'}
                onClick={() => handleItemClick('borrower_summary', 'dashboard')}
              />
              <MenuItem
                icon={Settings}
                label="Tanner Summary"
                level={1}
                isActive={currentTab === 'tanner_summary'}
                onClick={() => handleItemClick('tanner_summary', 'dashboard')}
              />
              <MenuItem
                icon={PieChart}
                label="Financial Overview"
                level={1}
                isActive={currentTab === 'financial_overview'}
                onClick={() => handleItemClick('financial_overview', 'dashboard')}
              />
            </MenuItem>

            {/* Seller Management */}
            <MenuItem
              icon={Handshake}
              label="Seller Management"
              hasChildren={true}
              isExpanded={expandedMenus.seller_management}
              onClick={() => toggleMenu('seller_management')}
            >
              <MenuItem
                icon={ShoppingCart}
                label="Seller Purchase"
                level={1}
                isActive={currentTab === 'seller_transactions'}
                onClick={() => handleItemClick('seller_transactions', 'seller_management')}
              />
              <MenuItem
                icon={FileText}
                label="Pending Seller Purchase"
                level={1}
                isActive={currentTab === 'pending_seller_transactions'}
                onClick={() => handleItemClick('pending_seller_transactions', 'seller_management')}
              />
              <MenuItem
                icon={CreditCard}
                label="Seller Payments"
                level={1}
                isActive={currentTab === 'seller_payment'}
                onClick={() => handleItemClick('seller_payment', 'seller_management')}
              />
            </MenuItem>

            {/* Buyer Management */}
            <MenuItem
              icon={ShoppingCart}
              label="Buyer Management"
              hasChildren={true}
              isExpanded={expandedMenus.buyer_management}
              onClick={() => toggleMenu('buyer_management')}
            >
              <MenuItem
                icon={ShoppingCart}
                label="Buyer Purchase"
                level={1}
                isActive={currentTab === 'buyer_transactions'}
                onClick={() => handleItemClick('buyer_transactions', 'buyer_management')}
              />
              <MenuItem
                icon={CreditCard}
                label="Buyer Payments"
                level={1}
                isActive={currentTab === 'buyer_payment'}
                onClick={() => handleItemClick('buyer_payment', 'buyer_management')}
              />
            </MenuItem>

            {/* Lender Management */}
            <MenuItem
              icon={DollarSign}
              label="Lender Management"
              hasChildren={true}
              isExpanded={expandedMenus.lender_management}
              onClick={() => toggleMenu('lender_management')}
            >
              <MenuItem
                icon={TrendingUp}
                label="Money Lent"
                level={1}
                isActive={currentTab === 'lender_transactions'}
                onClick={() => handleItemClick('lender_transactions', 'lender_management')}
              />
              <MenuItem
                icon={CreditCard}
                label="Lender Payments"
                level={1}
                isActive={currentTab === 'lender_payments'}
                onClick={() => handleItemClick('lender_payments', 'lender_management')}
              />
              <MenuItem
                icon={TrendingUp}
                label="Investment"
                level={1}
                isActive={currentTab === 'investment_transactions'}
                onClick={() => handleItemClick('investment_transactions', 'lender_management')}
              />
            </MenuItem>

            {/* Borrower Management */}
            <MenuItem
              icon={TrendingDown}
              label="Borrower Management"
              hasChildren={true}
              isExpanded={expandedMenus.borrower_management}
              onClick={() => toggleMenu('borrower_management')}
            >
              <MenuItem
                icon={TrendingDown}
                label="Money Borrowed"
                level={1}
                isActive={currentTab === 'borrower_transactions'}
                onClick={() => handleItemClick('borrower_transactions', 'borrower_management')}
              />
              <MenuItem
                icon={CreditCard}
                label="Borrower Payments"
                level={1}
                isActive={currentTab === 'borrower_payments'}
                onClick={() => handleItemClick('borrower_payments', 'borrower_management')}
              />
            </MenuItem>

            {/* Tanning Management */}
            <MenuItem
              icon={Settings}
              label="Tanning Management"
              hasChildren={true}
              isExpanded={expandedMenus.tanning_management}
              onClick={() => toggleMenu('tanning_management')}
            >
              <MenuItem
                icon={Settings}
                label="Tanning Transactions"
                level={1}
                isActive={currentTab === 'tanning_transactions'}
                onClick={() => handleItemClick('tanning_transactions', 'tanning_management')}
              />
              <MenuItem
                icon={CreditCard}
                label="Tanning Payments"
                level={1}
                isActive={currentTab === 'tanning_payments'}
                onClick={() => handleItemClick('tanning_payments', 'tanning_management')}
              />
            </MenuItem>

            {/* Expense Management */}
            <MenuItem
              icon={Receipt}
              label="Expenses Management"
              hasChildren={true}
              isExpanded={expandedMenus.expenses_management}
              onClick={() => toggleMenu('expenses_management')}
            >
              <MenuItem
                icon={Receipt}
                label="Closed Expenses"
                level={1}
                isActive={currentTab === 'closed_expenses'}
                onClick={() => handleItemClick('closed_expenses', 'expenses_management')}
              />
              <MenuItem
                icon={FileText}
                label="Open Expenses"
                level={1}
                isActive={currentTab === 'open_expenses'}
                onClick={() => handleItemClick('open_expenses', 'expenses_management')}
              />
            </MenuItem>

            {/* Register Users */}
            <MenuItem
              icon={UserPlus}
              label="Register Users"
              isActive={currentTab === 'register'}
              onClick={() => handleItemClick('register')}
            />

            {/* Database Admin */}
            <MenuItem
              icon={Database}
              label="Database Admin"
              isActive={currentTab === 'database_admin'}
              onClick={() => handleItemClick('database_admin')}
            />

            {/* Analytics */}
            <MenuItem
              icon={TrendingUp}
              label="Analytics"
              hasChildren={true}
              isExpanded={expandedMenus.analytics}
              onClick={() => toggleMenu('analytics')}
            >
              <MenuItem
                icon={Receipt}
                label="Expenses Analytics"
                level={1}
                isActive={currentTab === 'expenses_analytics'}
                onClick={() => handleItemClick('expenses_analytics', 'analytics')}
              />
              <MenuItem
                icon={ShoppingCart}
                label="Seller Purchase Analytics"
                level={1}
                isActive={currentTab === 'purchase_analytics'}
                onClick={() => handleItemClick('purchase_analytics', 'analytics')}
              />
              <MenuItem
                icon={ShoppingCart}
                label="Buyer Purchase Analytics"
                level={1}
                isActive={currentTab === 'buyer_purchase_analytics'}
                onClick={() => handleItemClick('buyer_purchase_analytics', 'analytics')}
              />
              <MenuItem
                icon={CreditCard}
                label="Buyer Payment Tracking"
                level={1}
                isActive={currentTab === 'buyer_payment_tracking'}
                onClick={() => handleItemClick('buyer_payment_tracking', 'analytics')}
              />
              <MenuItem
                icon={Building2}
                label="Seller Payment Tracking"
                level={1}
                isActive={currentTab === 'seller_payment_tracking'}
                onClick={() => handleItemClick('seller_payment_tracking', 'analytics')}
              />
              <MenuItem
                icon={PieChart}
                label="Monthly Analytics"
                level={1}
                isActive={currentTab === 'monthly_analytics'}
                onClick={() => handleItemClick('monthly_analytics', 'analytics')}
              />
            </MenuItem>

            {/* Logout */}
            <MenuItem
              icon={LogOut}
              label="Logout"
              isActive={false}
              onClick={onLogout}
            />
          </div>
        </nav>
      </div>
    </>
  );
};

export default Sidebar;