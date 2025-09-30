import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Label } from '../../ui/label';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { CalendarIcon, CreditCard, AlertTriangle, TrendingDown, Clock, CheckCircle, Building2 } from 'lucide-react';
import { mockSellerTransactions, mockSellerPayments, formatIndian } from '../../../mockData';
import { format, differenceInDays } from 'date-fns';
import ValueBox from '../ValueBox';

const SellerPaymentTracking = () => {
  const [filters, setFilters] = useState({
    startDate: null,
    endDate: null,
    sellerName: 'All',
    paymentStatus: 'All'
  });

  // Get unique sellers
  const uniqueSellers = [...new Set(mockSellerTransactions.map(t => `${t.firstName} ${t.lastName}`))];

  // Calculate payment tracking data
  const paymentTrackingData = useMemo(() => {
    const today = new Date();
    
    return mockSellerTransactions.map(transaction => {
      const sellerName = `${transaction.firstName} ${transaction.lastName}`;
      
      // Find payments for this transaction/seller
      const payments = mockSellerPayments.filter(p => 
        `${p.firstName} ${p.lastName}` === sellerName
      );
      
      const totalPaid = payments.reduce((sum, p) => sum + p.paymentMade, 0);
      const remainingAmount = transaction.price - totalPaid;
      
      // Calculate payment status (for sellers, we owe them money)
      let paymentStatus = 'Outstanding';
      let statusColor = 'yellow';
      
      if (remainingAmount <= 0) {
        paymentStatus = 'Paid';
        statusColor = 'green';
      } else {
        // Assume 30 days payment term for sellers
        const purchaseDate = new Date(transaction.purchaseDate);
        const dueDate = new Date(purchaseDate);
        dueDate.setDate(dueDate.getDate() + 30);
        
        const daysOverdue = differenceInDays(today, dueDate);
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
        sellerName,
        totalPaid,
        remainingAmount,
        paymentStatus,
        statusColor,
        daysOverdue: differenceInDays(today, new Date(transaction.purchaseDate)),
        payments
      };
    });
  }, []);

  // Filter tracking data
  const filteredData = useMemo(() => {
    return paymentTrackingData.filter(item => {
      let matches = true;
      
      // Date range filter
      if (filters.startDate && new Date(item.purchaseDate) < filters.startDate) {
        matches = false;
      }
      if (filters.endDate && new Date(item.purchaseDate) > filters.endDate) {
        matches = false;
      }
      
      // Seller name filter
      if (filters.sellerName !== 'All' && item.sellerName !== filters.sellerName) {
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
    const outstandingTransactions = filteredData.filter(item => item.paymentStatus === 'Outstanding').length;
    
    const totalOutstanding = filteredData.reduce((sum, item) => sum + Math.max(0, item.remainingAmount), 0);
    const totalPaid = filteredData.reduce((sum, item) => sum + item.totalPaid, 0);
    const totalTransactionValue = filteredData.reduce((sum, item) => sum + item.price, 0);
    
    return {
      totalTransactions,
      paidTransactions,
      overdueTransactions,
      outstandingTransactions,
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
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-500" />
            Seller Payment Tracking Filters
          </CardTitle>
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
              <Label>Seller</Label>
              <Select value={filters.sellerName} onValueChange={(value) => handleFilterChange('sellerName', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Sellers</SelectItem>
                  {uniqueSellers.map(seller => (
                    <SelectItem key={seller} value={seller}>{seller}</SelectItem>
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
                  <SelectItem value="Outstanding">Outstanding</SelectItem>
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
          title="Overdue Payments"
          value={summaryData.overdueTransactions}
          icon={Clock}
          color="red"
        />
        <ValueBox
          title="Payment Rate"
          value={`${summaryData.paymentRate.toFixed(1)}%`}
          icon={TrendingDown}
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
            <p className="text-sm text-slate-500">Fully Paid Sellers</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {summaryData.outstandingTransactions}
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
            <p className="text-sm text-slate-500">Past 30 Days</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total Owed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatIndian(summaryData.totalTransactionValue)}
            </div>
            <p className="text-sm text-slate-500">All Purchases</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Tracking Table */}
      <Card>
        <CardHeader>
          <CardTitle>Seller Payment Tracking Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Transaction ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Seller</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Purchase Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Leather Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Paid Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Outstanding</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Days Since Purchase</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredData
                  .sort((a, b) => {
                    // Sort by status priority: Overdue -> Due Soon -> Outstanding -> Paid
                    const statusOrder = { 'Overdue': 0, 'Due Soon': 1, 'Outstanding': 2, 'Paid': 3 };
                    return statusOrder[a.paymentStatus] - statusOrder[b.paymentStatus];
                  })
                  .map((item) => (
                  <tr key={item.logId} className="hover:bg-slate-50">
                    <td className="px-4 py-4 text-sm font-medium text-slate-900">{item.logId}</td>
                    <td className="px-4 py-4 text-sm text-slate-900">{item.sellerName}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {format(new Date(item.purchaseDate), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{item.type}</td>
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
                      <span className={item.daysOverdue > 30 ? 'text-red-600 font-medium' : 'text-slate-500'}>
                        {item.daysOverdue} days
                      </span>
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

export default SellerPaymentTracking;