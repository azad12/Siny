import React, { useState } from 'react';
import { Building2, CreditCard, AlertCircle, Info } from 'lucide-react';
import ValueBox from '../ValueBox';
import { calculateSellerSummary, mockSellerTransactions, mockSellerPayments, formatIndian } from '../../../mockData';
import SellerDetailedStatement from '../modals/SellerDetailedStatement';

const SellerDashboard = () => {
  const summary = calculateSellerSummary();
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  
  // Create breakdown data by combining transactions and payments
  const sellerBreakdown = mockSellerTransactions.reduce((acc, transaction) => {
    const sellerId = transaction.sellerId;
    const sellerName = `${transaction.firstName} ${transaction.lastName}`;
    
    if (!acc[sellerId]) {
      acc[sellerId] = {
        id: sellerId,
        name: sellerName,
        totalTransactions: 0,
        totalPayments: 0,
        remainingPayment: 0,
        lastTransaction: null
      };
    }
    
    acc[sellerId].totalTransactions += transaction.price;
    acc[sellerId].lastTransaction = transaction.purchaseDate;
    
    return acc;
  }, {});
  
  // Add payments to breakdown
  mockSellerPayments.forEach(payment => {
    const sellerId = payment.sellerId;
    if (sellerBreakdown[sellerId]) {
      sellerBreakdown[sellerId].totalPayments += payment.paymentMade;
    }
  });
  
  // Calculate remaining payments
  Object.values(sellerBreakdown).forEach(seller => {
    seller.remainingPayment = seller.totalTransactions - seller.totalPayments;
  });
  
  const breakdownArray = Object.values(sellerBreakdown);

  const handleSellerDoubleClick = (seller) => {
    setSelectedSeller(seller);
    setIsStatementModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ValueBox
          title="Total Transactions"
          value={summary.totalTransactions}
          icon={Building2}
          color="blue"
          isAmount={true}
        />
        <ValueBox
          title="Total Payments"
          value={summary.totalPayments}
          icon={CreditCard}
          color="green"
          isAmount={true}
        />
        <ValueBox
          title="Remaining Payment"
          value={summary.remainingPayment}
          icon={AlertCircle}
          color="yellow"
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

      {/* Seller Breakdown Table */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Seller Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Seller Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Total Transactions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Total Payments
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Remaining Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Last Transaction
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {breakdownArray.map((seller, index) => (
                <tr
                  key={seller.id}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                  onDoubleClick={() => handleSellerDoubleClick(seller)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    {seller.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {formatIndian(seller.totalTransactions)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {formatIndian(seller.totalPayments)}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                    seller.remainingPayment > 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {formatIndian(seller.remainingPayment)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {seller.lastTransaction ? new Date(seller.lastTransaction).toLocaleDateString('en-IN') : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Statement Modal */}
      <SellerDetailedStatement
        seller={selectedSeller}
        isOpen={isStatementModalOpen}
        onClose={() => {
          setIsStatementModalOpen(false);
          setSelectedSeller(null);
        }}
      />
    </div>
  );
};

export default SellerDashboard;