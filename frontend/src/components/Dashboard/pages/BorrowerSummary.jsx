import React from 'react';
import { Wallet, CreditCard, AlertCircle, Info } from 'lucide-react';
import ValueBox from '../ValueBox';

const BorrowerSummary = () => {
  // Mock data for borrowers
  const summary = {
    totalBorrowed: 0,
    totalPayments: 0,
    remaining: 0
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ValueBox
          title="Total Amount Borrowed"
          value={summary.totalBorrowed}
          icon={Wallet}
          color="red"
          isAmount={true}
        />
        <ValueBox
          title="Total Payments Made"
          value={summary.totalPayments}
          icon={CreditCard}
          color="green"
          isAmount={true}
        />
        <ValueBox
          title="Total Remaining"
          value={summary.remaining}
          icon={AlertCircle}
          color="orange"
          isAmount={true}
        />
      </div>

      {/* Tip Banner */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-md">
        <div className="flex items-center">
          <Info className="w-6 h-6 text-yellow-600 mr-3" />
          <span className="text-yellow-800 font-semibold text-lg">
            Tip: Double-click any row below to open the detailed statement.
          </span>
        </div>
      </div>

      {/* Borrower Summary Table */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Borrower Summary</h3>
        </div>
        <div className="p-6 text-center text-slate-500">
          <p>No borrower transactions found.</p>
        </div>
      </div>
    </div>
  );
};

export default BorrowerSummary;