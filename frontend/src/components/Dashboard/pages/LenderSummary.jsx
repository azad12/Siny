import React from 'react';
import { DollarSign, CreditCard, AlertCircle, Info } from 'lucide-react';
import ValueBox from '../ValueBox';
import { calculateLenderSummary, mockLenderTransactions, mockLenderPayments, formatIndian } from '../../../mockData';

const LenderSummary = () => {
  const summary = calculateLenderSummary();
  
  // Create breakdown data by combining transactions and payments
  const lenderBreakdown = mockLenderTransactions.reduce((acc, transaction) => {
    const lenderId = transaction.lenderId;
    const lenderName = `${transaction.firstName} ${transaction.lastName}`;
    
    if (!acc[lenderId]) {
      acc[lenderId] = {
        id: lenderId,
        name: lenderName,
        totalLent: 0,
        totalPayments: 0,
        remaining: 0,
        lastTransaction: null
      };
    }
    
    acc[lenderId].totalLent += transaction.amountLent;
    acc[lenderId].lastTransaction = transaction.date;
    
    return acc;
  }, {});
  
  // Add payments to breakdown
  mockLenderPayments.forEach(payment => {
    const lenderId = payment.lenderId;
    if (lenderBreakdown[lenderId]) {
      lenderBreakdown[lenderId].totalPayments += payment.paymentMade;
    }
  });
  
  // Calculate remaining
  Object.values(lenderBreakdown).forEach(lender => {
    lender.remaining = lender.totalLent - lender.totalPayments;
  });
  
  const breakdownArray = Object.values(lenderBreakdown);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ValueBox
          title="Total Amount Lent"
          value={summary.totalLent}
          icon={DollarSign}
          color="blue"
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
          color="red"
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

      {/* Lender Summary Table */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Lender Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Lender Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Total Lent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Total Payments
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Remaining
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Last Transaction
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {breakdownArray.map((lender, index) => (
                <tr
                  key={lender.id}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                  onDoubleClick={() => {
                    alert(`Opening detailed statement for ${lender.name}`);
                  }}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    {lender.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {formatIndian(lender.totalLent)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {formatIndian(lender.totalPayments)}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                    lender.remaining > 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {formatIndian(lender.remaining)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {lender.lastTransaction ? new Date(lender.lastTransaction).toLocaleDateString('en-IN') : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LenderSummary;