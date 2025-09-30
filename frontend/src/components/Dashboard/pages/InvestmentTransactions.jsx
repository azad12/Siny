import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, Info, TrendingUp } from 'lucide-react';
import { formatIndian, generateLogId } from '../../../mockData';
import { format } from 'date-fns';

const InvestmentTransactions = () => {
  const [formData, setFormData] = useState({
    investorName: '',
    investorPhone: '',
    amountInvested: '',
    investmentDate: null,
    comment: ''
  });
  const [status, setStatus] = useState('');
  const [investments, setInvestments] = useState([]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.investorName || !formData.amountInvested || !formData.investmentDate) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (parseFloat(formData.amountInvested) <= 0) {
      setStatus('❌ Investment amount must be greater than zero');
      return;
    }

    // Create new investment transaction
    const newInvestment = {
      logId: generateLogId('IT'),
      investorId: `I${Date.now()}`,
      firstName: formData.investorName.split(' ')[0] || '',
      lastName: formData.investorName.split(' ')[1] || '',
      amountInvested: parseFloat(formData.amountInvested),
      date: format(formData.investmentDate, 'yyyy-MM-dd'),
      comment: formData.comment,
      loggedBy: 'Current User',
      loggedOn: new Date().toISOString()
    };

    setInvestments([newInvestment, ...investments]);
    setStatus('✅ Investment transaction logged successfully');
    
    // Reset form
    setFormData({
      investorName: '',
      investorPhone: '',
      amountInvested: '',
      investmentDate: null,
      comment: ''
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Log Investment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="investorName">Investor Name</Label>
                  <Input
                    id="investorName"
                    value={formData.investorName}
                    onChange={(e) => handleInputChange('investorName', e.target.value)}
                    placeholder="Type to search investors"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="investorPhone">Phone & Address</Label>
                  <Input
                    id="investorPhone"
                    value={formData.investorPhone}
                    onChange={(e) => handleInputChange('investorPhone', e.target.value)}
                    placeholder="Select or type phone & address"
                  />
                </div>

                <div>
                  <Label htmlFor="amountInvested">Amount Invested (₹)</Label>
                  <Input
                    id="amountInvested"
                    type="number"
                    value={formData.amountInvested}
                    onChange={(e) => handleInputChange('amountInvested', e.target.value)}
                    placeholder="Enter investment amount"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <Label>Investment Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.investmentDate ? format(formData.investmentDate, 'dd/MM/yyyy') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.investmentDate}
                        onSelect={(date) => handleInputChange('investmentDate', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label htmlFor="comment">Comment</Label>
                  <Textarea
                    id="comment"
                    value={formData.comment}
                    onChange={(e) => handleInputChange('comment', e.target.value)}
                    placeholder="Investment purpose, terms, etc. (optional)"
                    rows={4}
                  />
                </div>

                <Button type="submit" className="w-full">
                  Log Transaction
                </Button>
              </div>
            </div>

            {status && (
              <div className={`p-4 rounded-md ${
                status.includes('✅') 
                  ? 'bg-green-50 border border-green-200 text-green-700' 
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}>
                {status}
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Pro Tip */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-md">
        <div className="flex items-center">
          <Info className="w-5 h-5 text-blue-600 mr-3" />
          <span className="text-blue-800 font-medium">
            Pro Tip: Double-click on any row to edit the log
          </span>
        </div>
      </div>

      {/* Investments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Investment Transactions Log</CardTitle>
        </CardHeader>
        <CardContent>
          {investments.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <TrendingUp className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <p>No investment transactions recorded yet.</p>
              <p className="text-sm">Add your first investment using the form above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Investor</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount Invested</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Investment Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Comment</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged By</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {investments.map((investment) => (
                    <tr
                      key={investment.logId}
                      className="hover:bg-slate-50 cursor-pointer"
                      onDoubleClick={() => alert(`Edit investment ${investment.logId}`)}
                    >
                      <td className="px-4 py-4 text-sm text-slate-900">{investment.logId}</td>
                      <td className="px-4 py-4 text-sm text-slate-900">
                        {investment.firstName} {investment.lastName}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-green-600">
                        {formatIndian(investment.amountInvested)}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {new Date(investment.date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600 max-w-xs truncate">
                        {investment.comment || 'N/A'}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">{investment.loggedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InvestmentTransactions;