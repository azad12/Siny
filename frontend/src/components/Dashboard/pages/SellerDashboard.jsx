import React, { useState, useEffect } from 'react';
import { Building2, CreditCard, AlertCircle, Info } from 'lucide-react';
import ValueBox from '../ValueBox';
import { formatIndian } from '../../../services/api';
import { sellerAPI } from '../../../services/api';
import SellerDetailedStatement from '../modals/SellerDetailedStatement';

const SellerDashboard = () => {
  const [summary, setSummary] = useState({ totalTransactions: 0, totalPayments: 0, remainingPayment: 0 });
  const [sellerBreakdown, setSellerBreakdown] = useState([]);
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch seller data from API
  useEffect(() => {
    const fetchSellerData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch dashboard summary and transactions/payments for breakdown
        const [dashboardData, transactions, payments] = await Promise.all([
          sellerAPI.getDashboard(),
          sellerAPI.getTransactions(),
          sellerAPI.getPayments()
        ]);
        
        setSummary(dashboardData);
        
        // Create seller breakdown from transactions and payments
        const breakdown = {};
        
        // Process transactions
        transactions.forEach(transaction => {
          const sellerKey = transaction.sellerName;
          if (!breakdown[sellerKey]) {
            breakdown[sellerKey] = {
              id: transaction.sellerId,
              name: transaction.sellerName,
              totalTransactions: 0,
              totalPayments: 0,
              remainingPayment: 0,
              lastTransaction: null
            };
          }
          
          breakdown[sellerKey].totalTransactions += transaction.price;
          breakdown[sellerKey].lastTransaction = transaction.purchaseDate;
        });
        
        // Process payments
        payments.forEach(payment => {
          const sellerKey = payment.sellerName;
          if (breakdown[sellerKey]) {
            breakdown[sellerKey].totalPayments += payment.paymentMade;
          }
        });
        
        // Calculate remaining payments
        Object.values(breakdown).forEach(seller => {
          seller.remainingPayment = seller.totalTransactions - seller.totalPayments;
        });
        
        setSellerBreakdown(Object.values(breakdown));
        
      } catch (error) {
        console.error('Error fetching seller data:', error);
        setError('Failed to load seller data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSellerData();
  }, []);

  const handleSellerDoubleClick = (seller) => {
    setSelectedSeller(seller);
    setIsStatementModalOpen(true);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-lg border border-slate-200 p-6 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-slate-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="h-6 bg-slate-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-4 bg-slate-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      </div>
    );
  }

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
              {sellerBreakdown.map((seller, index) => (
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