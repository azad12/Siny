import React, { useState, useEffect } from 'react';
import { DollarSign, CreditCard, AlertCircle, Info } from 'lucide-react';
import ValueBox from '../ValueBox';
import { formatIndian, lenderAPI } from '../../../services/api';
import LenderDetailedStatement from '../modals/LenderDetailedStatement';

const LenderSummary = () => {
  const [summary, setSummary] = useState({
    totalAmountLent: 0,
    totalPayments: 0,
    totalRemaining: 0
  });
  const [lenderBreakdown, setLenderBreakdown] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLender, setSelectedLender] = useState(null);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);

  useEffect(() => {
    const fetchLenderData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [transactionsData, paymentsData] = await Promise.all([
          lenderAPI.getTransactions(),
          lenderAPI.getPayments()
        ]);

        setTransactions(transactionsData);
        setPayments(paymentsData);

        // Calculate summary totals
        const totalAmountLent = transactionsData.reduce((sum, t) => sum + (t.amountLent || 0), 0);
        const totalPayments = paymentsData.reduce((sum, p) => sum + (p.paymentMade || 0), 0);
        const totalRemaining = totalAmountLent - totalPayments;

        setSummary({
          totalAmountLent,
          totalPayments,
          totalRemaining
        });

        // Create breakdown data by lender name
        const breakdown = transactionsData.reduce((acc, transaction) => {
          const lenderName = transaction.lenderName;
          
          if (!acc[lenderName]) {
            acc[lenderName] = {
              id: transaction.lenderId,
              name: lenderName,
              totalLent: 0,
              totalPayments: 0,
              remaining: 0,
              lastTransaction: null,
              transactionDates: []
            };
          }
          
          acc[lenderName].totalLent += transaction.amountLent;
          acc[lenderName].transactionDates.push(new Date(transaction.date));
          
          return acc;
        }, {});

        // Set the most recent transaction date for each lender
        Object.values(breakdown).forEach(lender => {
          if (lender.transactionDates.length > 0) {
            lender.lastTransaction = lender.transactionDates.sort((a, b) => b - a)[0];
          }
          delete lender.transactionDates;
        });

        // Add payments to breakdown
        paymentsData.forEach(payment => {
          const lenderName = payment.lenderName;
          if (breakdown[lenderName]) {
            breakdown[lenderName].totalPayments += payment.paymentMade;
          } else {
            breakdown[lenderName] = {
              id: payment.lenderId,
              name: payment.lenderName,
              totalLent: 0,
              totalPayments: payment.paymentMade,
              remaining: 0,
              lastTransaction: null
            };
          }
        });

        // Calculate remaining for each lender
        Object.values(breakdown).forEach(lender => {
          lender.remaining = lender.totalLent - lender.totalPayments;
        });

        setLenderBreakdown(Object.values(breakdown));

      } catch (error) {
        console.error('Error fetching lender data:', error);
        setError('Failed to load lender data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLenderData();
  }, []);

  const handleLenderDoubleClick = (lender) => {
    setSelectedLender(lender);
    setIsStatementModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ValueBox
          title="Total Amount Lent"
          value={summary.totalAmountLent}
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
          value={summary.totalRemaining}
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
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    <div className="animate-pulse">Loading lender data...</div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-red-500">
                    <AlertCircle className="mx-auto w-6 h-6 mb-2" />
                    {error}
                  </td>
                </tr>
              ) : lenderBreakdown.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    No lender data found. Create your first lender transaction to see data here.
                  </td>
                </tr>
              ) : (
                lenderBreakdown.map((lender, index) => (
                <tr
                  key={lender.id}
                  className="hover:bg-slate-50 cursor-pointer transition-colors"
                  onDoubleClick={() => handleLenderDoubleClick(lender)}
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Statement Modal */}
      <LenderDetailedStatement
        lender={selectedLender}
        isOpen={isStatementModalOpen}
        transactions={transactions}
        payments={payments}
        onClose={() => {
          setIsStatementModalOpen(false);
          setSelectedLender(null);
        }}
      />
    </div>
  );
};

export default LenderSummary;