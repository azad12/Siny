import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Label } from '../../ui/label';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { CalendarIcon, CreditCard, AlertTriangle, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { mockBuyerTransactions, mockBuyerPayments, formatIndian } from '../../../mockData';
import { format, differenceInDays } from 'date-fns';
import ValueBox from '../ValueBox';

const BuyerPaymentTracking = () => {
  const [filters, setFilters] = useState({
    startDate: null,
    endDate: null,
    buyerName: 'All',
    paymentStatus: 'All'
  });

  // Get unique buyers
  const uniqueBuyers = [...new Set(mockBuyerTransactions.map(t => `${t.firstName} ${t.lastName}`))];

  // Calculate payment tracking data
  const paymentTrackingData = useMemo(() => {
    const today = new Date();
    
    return mockBuyerTransactions.map(transaction => {
      const buyerName = `${transaction.firstName} ${transaction.lastName}`;
      
      // Find payments for this transaction/buyer
      const payments = mockBuyerPayments.filter(p => 
        `${p.firstName} ${p.lastName}` === buyerName
      );
      
      const totalPaid = payments.reduce((sum, p) => sum + p.paymentMade, 0);
      const remainingAmount = transaction.price - totalPaid;
      
      // Calculate payment status
      let paymentStatus = 'Pending';
      let statusColor = 'yellow';
      
      if (remainingAmount <= 0) {
        paymentStatus = 'Paid';
        statusColor = 'green';
      } else if (transaction.paymentDueDate) {
        const daysOverdue = differenceInDays(today, new Date(transaction.paymentDueDate));
        if (daysOverdue > 0) {
          paymentStatus = 'Overdue';
          statusColor = 'red';
        } else if (daysOverdue > -7) {
          paymentStatus = 'Due Soon';
          statusColor = 'orange';
        }
      }
      
      return {
        ...transaction,
        buyerName,
        totalPaid,
        remainingAmount,
        paymentStatus,
        statusColor,
        daysOverdue: transaction.paymentDueDate ? differenceInDays(today, new Date(transaction.paymentDueDate)) : null,
        payments
      };
    });
  }, []);

  // Filter tracking data
  const filteredData = useMemo(() => {
    return paymentTrackingData.filter(item => {
      let matches = true;
      
      // Date range filter
      if (filters.startDate && new Date(item.saleDate) < filters.startDate) {
        matches = false;
      }
      if (filters.endDate && new Date(item.saleDate) > filters.endDate) {
        matches = false;
      }
      
      // Buyer name filter
      if (filters.buyerName !== 'All' && item.buyerName !== filters.buyerName) {
        matches = false;
      }
      
      // Payment status filter
      if (filters.paymentStatus !== 'All' && item.paymentStatus !== filters.paymentStatus) {
        matches = false;
      }
      
      return matches;
    });
  }, [paymentTrackingData, filters]);

  // Calculate summary statistics
  const summaryData = useMemo(() => {
    const totalTransactions = filteredData.length;
    const paidTransactions = filteredData.filter(item => item.paymentStatus === 'Paid').length;
    const overdueTransactions = filteredData.filter(item => item.paymentStatus === 'Overdue').length;
    const pendingTransactions = filteredData.filter(item => item.paymentStatus === 'Pending').length;
    
    const totalOutstanding = filteredData.reduce((sum, item) => sum + Math.max(0, item.remainingAmount), 0);
    const totalPaid = filteredData.reduce((sum, item) => sum + item.totalPaid, 0);
    const totalTransactionValue = filteredData.reduce((sum, item) => sum + item.price, 0);
    
    return {
      totalTransactions,
      paidTransactions,
      overdueTransactions,
      pendingTransactions,
      totalOutstanding,
      totalPaid,
      totalTransactionValue,
      paymentRate: totalTransactionValue > 0 ? (totalPaid / totalTransactionValue) * 100 : 0
    };
  }, [filteredData]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getStatusBadge = (status, color) => {
    const colors = {
      green: 'bg-green-100 text-green-800',
      yellow: 'bg-yellow-100 text-yellow-800',
      orange: 'bg-orange-100 text-orange-800',
      red: 'bg-red-100 text-red-800'
    };
    
    return (
      <Badge className={colors[color] || colors.yellow}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Tracking Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.startDate ? format(filters.startDate, 'dd/MM/yyyy') : 'Start Date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.startDate}
                    onSelect={(date) => handleFilterChange('startDate', date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <div>
              <Label>End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.endDate ? format(filters.endDate, 'dd/MM/yyyy') : 'End Date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.endDate}
                    onSelect={(date) => handleFilterChange('endDate', date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <div>
              <Label>Buyer</Label>
              <Select value={filters.buyerName} onValueChange={(value) => handleFilterChange('buyerName', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Buyers</SelectItem>
                  {uniqueBuyers.map(buyer => (
                    <SelectItem key={buyer} value={buyer}>{buyer}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Payment Status</Label>
              <Select value={filters.paymentStatus} onValueChange={(value) => handleFilterChange('paymentStatus', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Status</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Overdue">Overdue</SelectItem>
                  <SelectItem value="Due Soon">Due Soon</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <ValueBox
          title="Total Outstanding"
          value={summaryData.totalOutstanding}
          icon={AlertTriangle}
          color="red"
          isAmount={true}
        />
        <ValueBox
          title="Total Paid"
          value={summaryData.totalPaid}
          icon={CheckCircle}
          color="green"
          isAmount={true}
        />
        <ValueBox
          title="Overdue Transactions"
          value={summaryData.overdueTransactions}
          icon={Clock}
          color="red"
        />
        <ValueBox
          title="Payment Rate"
          value={`${summaryData.paymentRate.toFixed(1)}%`}
          icon={TrendingUp}
          color="blue"
        />
      </div>

      {/* Payment Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {summaryData.paidTransactions}
            </div>
            <p className="text-sm text-slate-500">Fully Paid Transactions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {summaryData.pendingTransactions}
            </div>
            <p className="text-sm text-slate-500">Awaiting Payment</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {summaryData.overdueTransactions}
            </div>
            <p className="text-sm text-slate-500">Past Due Date</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatIndian(summaryData.totalTransactionValue)}
            </div>
            <p className="text-sm text-slate-500">All Transactions</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Tracking Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Tracking Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Transaction ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Buyer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sale Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Due Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Paid Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Remaining</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Days Overdue</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredData
                  .sort((a, b) => {
                    // Sort by status priority: Overdue -> Due Soon -> Pending -> Paid
                    const statusOrder = { 'Overdue': 0, 'Due Soon': 1, 'Pending': 2, 'Paid': 3 };
                    return statusOrder[a.paymentStatus] - statusOrder[b.paymentStatus];
                  })
                  .map((item) => (
                  <tr key={item.logId} className="hover:bg-slate-50">
                    <td className="px-4 py-4 text-sm font-medium text-slate-900">{item.logId}</td>
                    <td className="px-4 py-4 text-sm text-slate-900">{item.buyerName}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {format(new Date(item.saleDate), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {item.paymentDueDate ? format(new Date(item.paymentDueDate), 'dd/MM/yyyy') : 'N/A'}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{formatIndian(item.price)}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{formatIndian(item.totalPaid)}</td>
                    <td className="px-4 py-4 text-sm font-medium">
                      <span className={item.remainingAmount > 0 ? 'text-red-600' : 'text-green-600'}>
                        {formatIndian(Math.max(0, item.remainingAmount))}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      {getStatusBadge(item.paymentStatus, item.statusColor)}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {item.daysOverdue !== null ? (
                        <span className={item.daysOverdue > 0 ? 'text-red-600 font-medium' : 'text-slate-500'}>
                          {item.daysOverdue > 0 ? `+${item.daysOverdue}` : item.daysOverdue} days
                        </span>
                      ) : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BuyerPaymentTracking;