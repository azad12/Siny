import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Label } from '../../ui/label';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Button } from '../../ui/button';
import { CalendarIcon, TrendingUp, ShoppingCart, BarChart3, PieChart } from 'lucide-react';
import { mockBuyerTransactions, formatIndian } from '../../../mockData';
import { format } from 'date-fns';
import ValueBox from '../ValueBox';

const BuyerPurchaseAnalytics = () => {
  const [filters, setFilters] = useState({
    startDate: null,
    endDate: null,
    leatherType: 'All',
    buyerName: 'All'
  });

  // Get unique buyers and leather types
  const uniqueBuyers = [...new Set(mockBuyerTransactions.map(t => `${t.firstName} ${t.lastName}`))];
  const uniqueLeatherTypes = [...new Set(mockBuyerTransactions.map(t => t.type))];

  // Filter transactions based on selected filters
  const filteredTransactions = useMemo(() => {
    return mockBuyerTransactions.filter(transaction => {
      let matches = true;
      
      // Date range filter
      if (filters.startDate && new Date(transaction.saleDate) < filters.startDate) {
        matches = false;
      }
      if (filters.endDate && new Date(transaction.saleDate) > filters.endDate) {
        matches = false;
      }
      
      // Leather type filter
      if (filters.leatherType !== 'All' && transaction.type !== filters.leatherType) {
        matches = false;
      }
      
      // Buyer name filter
      const buyerName = `${transaction.firstName} ${transaction.lastName}`;
      if (filters.buyerName !== 'All' && buyerName !== filters.buyerName) {
        matches = false;
      }
      
      return matches;
    });
  }, [filters]);

  // Calculate analytics data
  const analyticsData = useMemo(() => {
    const totalTransactions = filteredTransactions.length;
    const totalValue = filteredTransactions.reduce((sum, t) => sum + t.price, 0);
    const averageValue = totalTransactions > 0 ? totalValue / totalTransactions : 0;
    const totalQuantity = filteredTransactions.reduce((sum, t) => sum + t.quantity, 0);
    
    // Group by leather type
    const byLeatherType = filteredTransactions.reduce((acc, t) => {
      if (!acc[t.type]) {
        acc[t.type] = { quantity: 0, value: 0, count: 0 };
      }
      acc[t.type].quantity += t.quantity;
      acc[t.type].value += t.price;
      acc[t.type].count += 1;
      return acc;
    }, {});
    
    // Group by buyer
    const byBuyer = filteredTransactions.reduce((acc, t) => {
      const buyerName = `${t.firstName} ${t.lastName}`;
      if (!acc[buyerName]) {
        acc[buyerName] = { quantity: 0, value: 0, count: 0 };
      }
      acc[buyerName].quantity += t.quantity;
      acc[buyerName].value += t.price;
      acc[buyerName].count += 1;
      return acc;
    }, {});
    
    // Monthly trends
    const monthlyData = filteredTransactions.reduce((acc, t) => {
      const month = format(new Date(t.saleDate), 'MMM yyyy');
      if (!acc[month]) {
        acc[month] = { quantity: 0, value: 0, count: 0 };
      }
      acc[month].quantity += t.quantity;
      acc[month].value += t.price;
      acc[month].count += 1;
      return acc;
    }, {});
    
    return {
      totalTransactions,
      totalValue,
      averageValue,
      totalQuantity,
      byLeatherType,
      byBuyer,
      monthlyData
    };
  }, [filteredTransactions]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Analytics</CardTitle>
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
              <Label>Leather Type</Label>
              <Select value={filters.leatherType} onValueChange={(value) => handleFilterChange('leatherType', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Types</SelectItem>
                  {uniqueLeatherTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <ValueBox
          title="Total Transactions"
          value={analyticsData.totalTransactions}
          icon={ShoppingCart}
          color="blue"
        />
        <ValueBox
          title="Total Value"
          value={analyticsData.totalValue}
          icon={TrendingUp}
          color="green"
          isAmount={true}
        />
        <ValueBox
          title="Average Transaction"
          value={analyticsData.averageValue}
          icon={BarChart3}
          color="purple"
          isAmount={true}
        />
        <ValueBox
          title="Total Quantity"
          value={analyticsData.totalQuantity}
          icon={PieChart}
          color="orange"
        />
      </div>

      {/* Analytics Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Leather Type */}
        <Card>
          <CardHeader>
            <CardTitle>Analysis by Leather Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Count</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total Value</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {Object.entries(analyticsData.byLeatherType).map(([type, data]) => (
                    <tr key={type}>
                      <td className="px-4 py-4 text-sm font-medium text-slate-900">{type}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{data.count}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{data.quantity}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{formatIndian(data.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* By Buyer */}
        <Card>
          <CardHeader>
            <CardTitle>Analysis by Buyer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Buyer</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Count</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total Value</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {Object.entries(analyticsData.byBuyer)
                    .sort(([,a], [,b]) => b.value - a.value)
                    .map(([buyer, data]) => (
                    <tr key={buyer}>
                      <td className="px-4 py-4 text-sm font-medium text-slate-900">{buyer}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{data.count}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{data.quantity}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{formatIndian(data.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Purchase Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Month</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Transactions</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total Quantity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total Value</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Avg Value</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {Object.entries(analyticsData.monthlyData)
                  .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                  .map(([month, data]) => (
                  <tr key={month}>
                    <td className="px-4 py-4 text-sm font-medium text-slate-900">{month}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{data.count}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{data.quantity}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{formatIndian(data.value)}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {formatIndian(data.count > 0 ? data.value / data.count : 0)}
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

export default BuyerPurchaseAnalytics;