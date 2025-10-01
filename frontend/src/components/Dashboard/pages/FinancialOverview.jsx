import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Wallet, CreditCard, Receipt, AlertTriangle, PieChart } from 'lucide-react';
import ValueBox from '../ValueBox';
import { sellerAPI, buyerAPI } from '../../../services/api';

const FinancialOverview = () => {
  const [overview, setOverview] = useState({
    buyerRevenue: 0,
    sellerPayments: 0,
    lenderRemaining: 0,
    expenses: 0,
    totalCashInHand: 0,
    // Payable amounts
    sellerRemaining: 0,
    buyerRemaining: 0,
    totalPayable: 0,
    // Calculated values
    remainingCash: 0,
    netOutstanding: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFinancialData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch data from all relevant APIs
        const [
          sellerTransactions,
          sellerPayments,
          buyerTransactions,
          buyerPayments
        ] = await Promise.all([
          sellerAPI.getTransactions(),
          sellerAPI.getPayments(),
          buyerAPI.getTransactions(),
          buyerAPI.getPayments()
        ]);

        // Calculate totals
        const buyerRevenue = buyerTransactions.reduce((sum, t) => sum + (t.price || 0), 0);
        const totalSellerPayments = sellerPayments.reduce((sum, p) => sum + (p.paymentMade || 0), 0);
        const totalBuyerPayments = buyerPayments.reduce((sum, p) => sum + (p.paymentMade || 0), 0);
        const totalSellerTransactions = sellerTransactions.reduce((sum, t) => sum + (t.price || 0), 0);

        // Calculate remaining amounts
        const sellerRemaining = totalSellerTransactions - totalSellerPayments;
        const buyerRemaining = buyerRevenue - totalBuyerPayments;

        // Calculate cash in hand (what we have received)
        const totalCashInHand = totalBuyerPayments + 0; // + any other income sources
        
        // Total payable (what we owe)
        const totalPayable = sellerRemaining + 0; // + lender amounts when available

        // Calculate remaining cash and net outstanding
        const remainingCash = totalCashInHand - totalSellerPayments - 0; // - expenses when available
        const netOutstanding = buyerRemaining - sellerRemaining;

        setOverview({
          buyerRevenue,
          sellerPayments: totalSellerPayments,
          lenderRemaining: 0, // TODO: Add when lender API is integrated
          expenses: 0, // TODO: Add when expense API is integrated
          totalCashInHand,
          sellerRemaining,
          buyerRemaining,
          totalPayable,
          remainingCash,
          netOutstanding
        });

      } catch (error) {
        console.error('Error fetching financial overview data:', error);
        setError('Failed to load financial data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchFinancialData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-pulse text-slate-600">Loading financial overview...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-red-600 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2" />
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Cash in Hand Section */}
      <div>
        <h4 className="text-xl font-semibold text-slate-800 mb-4 pb-2 border-b-2 border-blue-500">
          Cash in Hand
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ValueBox
            title="Total Buyer Revenue"
            value={overview.buyerRevenue}
            icon={TrendingUp}
            color="green"
            isAmount={true}
          />
          <ValueBox
            title="Total Investment"
            value={0}
            icon={DollarSign}
            color="blue"
            isAmount={true}
          />
          <ValueBox
            title="Total Lender Remaining"
            value={overview.lenderRemaining}
            icon={Wallet}
            color="purple"
            isAmount={true}
          />
          <ValueBox
            title="Total Seller Payments"
            value={overview.sellerPayments}
            icon={CreditCard}
            color="teal"
            isAmount={true}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <ValueBox
            title="Total Expenses"
            value={overview.expenses}
            icon={Receipt}
            color="orange"
            isAmount={true}
          />
          <ValueBox
            title="Total Borrower Remaining"
            value={0}
            icon={AlertTriangle}
            color="red"
            isAmount={true}
          />
          <ValueBox
            title="Total Tanner Payments"
            value={0}
            icon={Receipt}
            color="yellow"
            isAmount={true}
          />
          <ValueBox
            title="Remaining Cash"
            value={overview.remainingCash}
            icon={PieChart}
            color="green"
            isAmount={true}
          />
        </div>
      </div>

      {/* Outstanding on Paper Section */}
      <div>
        <h4 className="text-xl font-semibold text-slate-800 mb-4 pb-2 border-b-2 border-green-500">
          Outstanding on Paper
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ValueBox
            title="Remaining Buyer Payment"
            value={overview.buyerRemaining}
            icon={TrendingDown}
            color="red"
            isAmount={true}
          />
          <ValueBox
            title="Total Borrower Remaining"
            value={0}
            icon={AlertTriangle}
            color="orange"
            isAmount={true}
          />
          <ValueBox
            title="Remaining Cash on Paper"
            value={overview.buyerRemaining}
            icon={PieChart}
            color="blue"
            isAmount={true}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          <ValueBox
            title="Remaining Seller Payment"
            value={overview.sellerRemaining}
            icon={CreditCard}
            color="yellow"
            isAmount={true}
          />
          <ValueBox
            title="Total Lender Remaining"
            value={overview.lenderRemaining}
            icon={Wallet}
            color="purple"
            isAmount={true}
          />
          <ValueBox
            title="Total Tanner Remaining"
            value={0}
            icon={Receipt}
            color="teal"
            isAmount={true}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          <ValueBox
            title="Open Expenses"
            value={overview.openExpenses}
            icon={AlertTriangle}
            color="red"
            isAmount={true}
          />
          <ValueBox
            title="Unsold Leather on Paper"
            value={0}
            icon={Receipt}
            color="orange"
            isAmount={true}
          />
          <ValueBox
            title="Net Outstanding Amount"
            value={overview.netOutstanding}
            icon={PieChart}
            color="blue"
            isAmount={true}
          />
        </div>
      </div>

      {/* Summary Section */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <h4 className="text-lg font-semibold text-slate-800 mb-4">Financial Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <p className="text-sm text-slate-600">Total Cash Available</p>
            <p className="text-2xl font-bold text-green-600">
              {overview.remainingCash >= 0 ? '+' : ''}{overview.remainingCash.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-slate-600">Net Outstanding</p>
            <p className={`text-2xl font-bold ${overview.netOutstanding >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {overview.netOutstanding >= 0 ? '+' : ''}{overview.netOutstanding.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialOverview;