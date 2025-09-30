import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, Info, TrendingDown } from 'lucide-react';
import { formatIndian, generateLogId } from '../../../mockData';
import { format } from 'date-fns';

const BorrowerTransactions = () => {
  const [formData, setFormData] = useState({
    borrowerName: '',
    borrowerPhone: '',
    amountBorrowed: '',
    borrowedDate: null,
    comment: ''
  });
  const [status, setStatus] = useState('');
  const [transactions, setTransactions] = useState([]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.borrowerName || !formData.amountBorrowed || !formData.borrowedDate) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (parseFloat(formData.amountBorrowed) <= 0) {
      setStatus('❌ Amount borrowed must be greater than zero');
      return;
    }

    // Create new borrower transaction
    const newTransaction = {
      logId: generateLogId('BT'),
      borrowerId: `BR${Date.now()}`,
      firstName: formData.borrowerName.split(' ')[0] || '',
      lastName: formData.borrowerName.split(' ')[1] || '',
      amountBorrowed: parseFloat(formData.amountBorrowed),
      date: format(formData.borrowedDate, 'yyyy-MM-dd'),
      comment: formData.comment,
      loggedBy: 'Current User',
      loggedOn: new Date().toISOString()
    };

    setTransactions([newTransaction, ...transactions]);
    setStatus('✅ Borrower transaction logged successfully');
    
    // Reset form
    setFormData({
      borrowerName: '',
      borrowerPhone: '',
      amountBorrowed: '',
      borrowedDate: null,
      comment: ''
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-red-500" />
            Log Money Borrowed
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="borrowerName">Borrower Name</Label>
                  <Input
                    id="borrowerName"
                    value={formData.borrowerName}
                    onChange={(e) => handleInputChange('borrowerName', e.target.value)}
                    placeholder="Type to search borrowers"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="borrowerPhone">Phone & Address</Label>
                  <Input
                    id="borrowerPhone"
                    value={formData.borrowerPhone}
                    onChange={(e) => handleInputChange('borrowerPhone', e.target.value)}
                    placeholder="Select or type phone & address"
                  />
                </div>

                <div>
                  <Label htmlFor="amountBorrowed">Amount Borrowed (₹)</Label>
                  <Input
                    id="amountBorrowed"
                    type="number"
                    value={formData.amountBorrowed}
                    onChange={(e) => handleInputChange('amountBorrowed', e.target.value)}
                    placeholder="Enter amount borrowed"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <Label>Borrowed Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.borrowedDate ? format(formData.borrowedDate, 'dd/MM/yyyy') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.borrowedDate}
                        onSelect={(date) => handleInputChange('borrowedDate', date)}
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
                    placeholder="Purpose, terms, etc. (optional)"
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

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Borrower Transactions Log</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <TrendingDown className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <p>No borrower transactions recorded yet.</p>
              <p className="text-sm">Add your first borrowing transaction using the form above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Borrower</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount Borrowed</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Borrowed Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Comment</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged By</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.logId}
                      className="hover:bg-slate-50 cursor-pointer"
                      onDoubleClick={() => alert(`Edit transaction ${transaction.logId}`)}
                    >
                      <td className="px-4 py-4 text-sm text-slate-900">{transaction.logId}</td>
                      <td className="px-4 py-4 text-sm text-slate-900">
                        {transaction.firstName} {transaction.lastName}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-red-600">
                        {formatIndian(transaction.amountBorrowed)}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {new Date(transaction.date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600 max-w-xs truncate">
                        {transaction.comment || 'N/A'}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">{transaction.loggedBy}</td>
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

export default BorrowerTransactions;