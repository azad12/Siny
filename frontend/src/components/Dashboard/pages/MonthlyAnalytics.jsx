import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Label } from '../../ui/label';
import { TrendingUp, TrendingDown, BarChart3, PieChart, Calendar, AlertCircle } from 'lucide-react';
import { formatIndian, sellerAPI, buyerAPI } from '../../../services/api';
import { format } from 'date-fns';
import ValueBox from '../ValueBox';

const MonthlyAnalytics = () => {
  const [selectedYear, setSelectedYear] = useState('2025');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [allTransactions, setAllTransactions] = useState([]);
  const [allPayments, setAllPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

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

        // Combine all transactions and payments with source info
        const combinedTransactions = [
          ...sellerTransactions.map(t => ({ ...t, source: 'seller' })),
          ...buyerTransactions.map(t => ({ ...t, source: 'buyer', saleDate: t.saleDate }))
        ];

        const combinedPayments = [
          ...sellerPayments.map(p => ({ ...p, source: 'seller' })),
          ...buyerPayments.map(p => ({ ...p, source: 'buyer' }))
        ];

        setAllTransactions(combinedTransactions);
        setAllPayments(combinedPayments);

      } catch (error) {
        console.error('Error fetching monthly analytics data:', error);
        setError('Failed to load analytics data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Generate available years and months
  const availableYears = ['2024', '2025'];
  const availableMonths = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];

  // Calculate monthly analytics
  const monthlyData = useMemo(() => {
    if (isLoading || error) {
      return {
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0,
        sellerTransactions: 0,
        sellerPayments: 0,
        buyerTransactions: 0,
        buyerPayments: 0,
        expenses: 0,
        openExpenses: 0
      };
    }

    const targetMonth = `${selectedYear}-${selectedMonth}`;
    
    // Filter transactions for selected month from real API data
    const sellerTransactionsMonth = allTransactions.filter(t => 
      t.source === 'seller' && t.purchaseDate && t.purchaseDate.startsWith(targetMonth)
    );
    const sellerPaymentsMonth = allPayments.filter(p => 
      p.source === 'seller' && p.date && p.date.startsWith(targetMonth)
    );
    const buyerTransactionsMonth = allTransactions.filter(t => 
      t.source === 'buyer' && t.saleDate && t.saleDate.startsWith(targetMonth)
    );
    const buyerPaymentsMonth = allPayments.filter(p => 
      p.source === 'buyer' && p.date && p.date.startsWith(targetMonth)
    );
    // Note: Expenses will be added when expense API is integrated
    const expensesMonth = [];
    const openExpensesMonth = [];

    // Calculate totals
    const sellerPurchaseTotal = sellerTransactionsMonth.reduce((sum, t) => sum + t.price, 0);
    const sellerPaymentTotal = sellerPaymentsMonth.reduce((sum, p) => sum + p.paymentMade, 0);
    const buyerSalesTotal = buyerTransactionsMonth.reduce((sum, t) => sum + t.price, 0);
    const buyerPaymentTotal = buyerPaymentsMonth.reduce((sum, p) => sum + p.paymentMade, 0);
    const expensesTotal = expensesMonth.reduce((sum, e) => sum + e.amount, 0);
    const openExpensesTotal = openExpensesMonth.reduce((sum, e) => sum + e.amount, 0);

    // Calculate profit/loss
    const totalRevenue = buyerSalesTotal;
    const totalCosts = sellerPurchaseTotal + expensesTotal;
    const grossProfit = totalRevenue - totalCosts;
    const netCashFlow = buyerPaymentTotal - sellerPaymentTotal - expensesTotal;

    // Calculate by leather type
    const byLeatherType = {};
    
    sellerTransactionsMonth.forEach(t => {
      if (!byLeatherType[t.type]) {
        byLeatherType[t.type] = { purchases: 0, sales: 0, quantity: 0 };
      }
      byLeatherType[t.type].purchases += t.price;
      byLeatherType[t.type].quantity += t.quantity;
    });
    
    buyerTransactionsMonth.forEach(t => {
      if (!byLeatherType[t.type]) {
        byLeatherType[t.type] = { purchases: 0, sales: 0, quantity: 0 };
      }
      byLeatherType[t.type].sales += t.price;
    });

    // Calculate expense breakdown
    const expenseBreakdown = {};
    expensesMonth.forEach(e => {
      if (!expenseBreakdown[e.category]) {
        expenseBreakdown[e.category] = 0;
      }
      expenseBreakdown[e.category] += e.amount;
    });

    return {
      sellerPurchaseTotal,
      sellerPaymentTotal,
      buyerSalesTotal,
      buyerPaymentTotal,
      expensesTotal,
      openExpensesTotal,
      grossProfit,
      netCashFlow,
      byLeatherType,
      expenseBreakdown,
      transactions: {
        sellerCount: sellerTransactionsMonth.length,
        buyerCount: buyerTransactionsMonth.length,
        expenseCount: expensesMonth.length
      }
    };
  }, [selectedYear, selectedMonth, allTransactions, allPayments, isLoading, error]);

  const selectedMonthName = availableMonths.find(m => m.value === selectedMonth)?.label || '';

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-pulse text-slate-600">Loading monthly analytics...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-red-600 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Month/Year Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            Monthly Analytics - {selectedMonthName} {selectedYear}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Year</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableYears.map(year => (
                    <SelectItem key={year} value={year}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Month</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableMonths.map(month => (
                    <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <ValueBox
          title="Gross Profit"
          value={monthlyData.grossProfit}
          icon={monthlyData.grossProfit >= 0 ? TrendingUp : TrendingDown}
          color={monthlyData.grossProfit >= 0 ? "green" : "red"}
          isAmount={true}
        />
        <ValueBox
          title="Net Cash Flow"
          value={monthlyData.netCashFlow}
          icon={monthlyData.netCashFlow >= 0 ? TrendingUp : TrendingDown}
          color={monthlyData.netCashFlow >= 0 ? "green" : "red"}
          isAmount={true}
        />
        <ValueBox
          title="Total Revenue"
          value={monthlyData.buyerSalesTotal}
          icon={BarChart3}
          color="blue"
          isAmount={true}
        />
        <ValueBox
          title="Total Expenses"
          value={monthlyData.expensesTotal}
          icon={PieChart}
          color="orange"
          isAmount={true}
        />
      </div>

      {/* Revenue vs Costs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue & Costs Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-green-800">Buyer Sales Revenue</span>
                <span className="font-bold text-green-600">{formatIndian(monthlyData.buyerSalesTotal)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <span className="font-medium text-red-800">Seller Purchase Costs</span>
                <span className="font-bold text-red-600">{formatIndian(monthlyData.sellerPurchaseTotal)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="font-medium text-orange-800">Operating Expenses</span>
                <span className="font-bold text-orange-600">{formatIndian(monthlyData.expensesTotal)}</span>
              </div>
              <div className="border-t pt-3">
                <div className={`flex justify-between items-center p-3 rounded-lg ${
                  monthlyData.grossProfit >= 0 ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  <span className={`font-bold ${
                    monthlyData.grossProfit >= 0 ? 'text-green-800' : 'text-red-800'
                  }`}>Gross Profit</span>
                  <span className={`font-bold text-lg ${
                    monthlyData.grossProfit >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>{formatIndian(monthlyData.grossProfit)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cash Flow Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="font-medium text-blue-800">Cash Received (Buyers)</span>
                <span className="font-bold text-blue-600">{formatIndian(monthlyData.buyerPaymentTotal)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="font-medium text-purple-800">Cash Paid (Sellers)</span>
                <span className="font-bold text-purple-600">{formatIndian(monthlyData.sellerPaymentTotal)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="font-medium text-orange-800">Cash Paid (Expenses)</span>
                <span className="font-bold text-orange-600">{formatIndian(monthlyData.expensesTotal)}</span>
              </div>
              <div className="border-t pt-3">
                <div className={`flex justify-between items-center p-3 rounded-lg ${
                  monthlyData.netCashFlow >= 0 ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  <span className={`font-bold ${
                    monthlyData.netCashFlow >= 0 ? 'text-green-800' : 'text-red-800'
                  }`}>Net Cash Flow</span>
                  <span className={`font-bold text-lg ${
                    monthlyData.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>{formatIndian(monthlyData.netCashFlow)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analysis by Leather Type */}
      <Card>
        <CardHeader>
          <CardTitle>Performance by Leather Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Leather Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Purchases</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sales</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Gross Margin</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Margin %</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total Quantity</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {Object.entries(monthlyData.byLeatherType).map(([type, data]) => {
                  const margin = data.sales - data.purchases;
                  const marginPercent = data.purchases > 0 ? (margin / data.purchases) * 100 : 0;
                  
                  return (
                    <tr key={type}>
                      <td className="px-4 py-4 text-sm font-medium text-slate-900">{type}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{formatIndian(data.purchases)}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{formatIndian(data.sales)}</td>
                      <td className={`px-4 py-4 text-sm font-medium ${margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatIndian(margin)}
                      </td>
                      <td className={`px-4 py-4 text-sm font-medium ${marginPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {marginPercent.toFixed(1)}%
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">{data.quantity}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Expense Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Expense Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">% of Total Expenses</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {Object.entries(monthlyData.expenseBreakdown)
                  .sort(([,a], [,b]) => b - a)
                  .map(([category, amount]) => {
                    const percentage = monthlyData.expensesTotal > 0 ? (amount / monthlyData.expensesTotal) * 100 : 0;
                    
                    return (
                      <tr key={category}>
                        <td className="px-4 py-4 text-sm font-medium text-slate-900">{category}</td>
                        <td className="px-4 py-4 text-sm text-slate-600">{formatIndian(amount)}</td>
                        <td className="px-4 py-4 text-sm text-slate-600">{percentage.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Seller Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {monthlyData.transactions.sellerCount}
            </div>
            <p className="text-sm text-slate-500">Purchase transactions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Buyer Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {monthlyData.transactions.buyerCount}
            </div>
            <p className="text-sm text-slate-500">Sale transactions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Expense Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {monthlyData.transactions.expenseCount}
            </div>
            <p className="text-sm text-slate-500">Expense transactions</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MonthlyAnalytics;