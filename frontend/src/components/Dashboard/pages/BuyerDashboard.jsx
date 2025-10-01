import React, { useState, useEffect } from 'react';
import { ShoppingCart, CreditCard, AlertCircle, Info } from 'lucide-react';
import ValueBox from '../ValueBox';
import { formatIndian, buyerAPI } from '../../../services/api';
import BuyerDetailedStatement from '../modals/BuyerDetailedStatement';

const BuyerDashboard = () => {
  const [summary, setSummary] = useState({
    totalTransactions: 0,
    totalPayments: 0,
    remainingPayment: 0
  });
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [buyerBreakdown, setBuyerBreakdown] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);

  // Fetch buyer data on component mount
  useEffect(() => {
    const fetchBuyerData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch transactions and payments from API
        const [transactionsData, paymentsData] = await Promise.all([
          buyerAPI.getTransactions(),
          buyerAPI.getPayments()
        ]);

        setTransactions(transactionsData);
        setPayments(paymentsData);

        // Calculate summary
        const totalTransactions = transactionsData.reduce((sum, t) => sum + (t.price || 0), 0);
        const totalPayments = paymentsData.reduce((sum, p) => sum + (p.paymentMade || 0), 0);
        const remainingPayment = totalTransactions - totalPayments;

        setSummary({
          totalTransactions,
          totalPayments,
          remainingPayment
        });

        // Create breakdown data by combining transactions and payments
        // Group by buyerName to handle data inconsistencies with buyerId
        const breakdown = transactionsData.reduce((acc, transaction) => {
          const buyerName = transaction.buyerName;
          const buyerId = transaction.buyerId;
          
          if (!acc[buyerName]) {
            acc[buyerName] = {
              id: buyerId, // Use first buyerId encountered for this buyer
              name: buyerName,
              totalTransactions: 0,
              totalPayments: 0,
              remainingPayment: 0,
              lastTransaction: null,
              transactionDates: []
            };
          }
          
          acc[buyerName].totalTransactions += transaction.price;
          acc[buyerName].transactionDates.push(new Date(transaction.saleDate));
          
          return acc;
        }, {});
        
        // Set the most recent transaction date for each buyer
        Object.values(breakdown).forEach(buyer => {
          if (buyer.transactionDates.length > 0) {
            buyer.lastTransaction = buyer.transactionDates.sort((a, b) => b - a)[0];
          }
          delete buyer.transactionDates; // Clean up temporary field
        });
        
        // Add payments to breakdown (group by buyerName)
        paymentsData.forEach(payment => {
          const buyerName = payment.buyerName;
          if (breakdown[buyerName]) {
            breakdown[buyerName].totalPayments += payment.paymentMade;
          } else {
            // Create entry for buyers who only have payments (no transactions)
            breakdown[buyerName] = {
              id: payment.buyerId,
              name: payment.buyerName,
              totalTransactions: 0,
              totalPayments: payment.paymentMade,
              remainingPayment: 0,
              lastTransaction: null
            };
          }
        });
        
        // Calculate remaining payments
        Object.values(breakdown).forEach(buyer => {
          buyer.remainingPayment = buyer.totalTransactions - buyer.totalPayments;
        });
        
        setBuyerBreakdown(Object.values(breakdown));

      } catch (error) {
        console.error('Error fetching buyer dashboard data:', error);
        setError('Failed to load buyer dashboard data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBuyerData();
  }, []);

  const handleBuyerDoubleClick = (buyer) => {
    setSelectedBuyer(buyer);
    setIsStatementModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ValueBox
          title="Total Transactions"
          value={summary.totalTransactions}
          icon={ShoppingCart}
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

      {/* Buyer Breakdown Table */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Buyer Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Buyer Name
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
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    <div className="animate-pulse">Loading buyer data...</div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-red-500">
                    <AlertCircle className="mx-auto w-6 h-6 mb-2" />
                    {error}
                  </td>
                </tr>
              ) : buyerBreakdown.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    No buyer transactions found. Create your first buyer transaction to see data here.
                  </td>
                </tr>
              ) : (
                buyerBreakdown.map((buyer, index) => (
                <tr
                  key={buyer.id}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                  onDoubleClick={() => handleBuyerDoubleClick(buyer)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    {buyer.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {formatIndian(buyer.totalTransactions)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {formatIndian(buyer.totalPayments)}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                    buyer.remainingPayment > 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {formatIndian(buyer.remainingPayment)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {buyer.lastTransaction ? new Date(buyer.lastTransaction).toLocaleDateString('en-IN') : 'N/A'}
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Statement Modal */}
      <BuyerDetailedStatement
        buyer={selectedBuyer}
        isOpen={isStatementModalOpen}
        transactions={transactions}
        payments={payments}
        onClose={() => {
          setIsStatementModalOpen(false);
          setSelectedBuyer(null);
        }}
      />
    </div>
  );
};

export default BuyerDashboard;