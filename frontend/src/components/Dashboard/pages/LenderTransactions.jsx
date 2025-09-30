import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, Info } from 'lucide-react';
import { mockLenderTransactions, formatIndian, generateLogId } from '../../../mockData';
import { format } from 'date-fns';

const LenderTransactions = () => {
  const [formData, setFormData] = useState({
    lenderName: '',
    lenderPhone: '',
    amountLent: '',
    lentDate: null,
    comment: ''
  });
  const [status, setStatus] = useState('');
  const [transactions, setTransactions] = useState(mockLenderTransactions);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.lenderName || !formData.amountLent || !formData.lentDate) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (parseFloat(formData.amountLent) <= 0) {
      setStatus('❌ Amount lent must be greater than zero');
      return;
    }

    // Create new lender transaction
    const newTransaction = {
      logId: generateLogId('LT'),
      lenderId: `L${Date.now()}`,
      firstName: formData.lenderName.split(' ')[0] || '',
      lastName: formData.lenderName.split(' ')[1] || '',
      amountLent: parseFloat(formData.amountLent),
      date: format(formData.lentDate, 'yyyy-MM-dd'),
      comment: formData.comment,
      loggedBy: 'Current User',
      loggedOn: new Date().toISOString()
    };

    setTransactions([newTransaction, ...transactions]);
    setStatus('✅ Lender transaction logged successfully');
    
    // Reset form
    setFormData({
      lenderName: '',
      lenderPhone: '',
      amountLent: '',
      lentDate: null,
      comment: ''
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Money Lent</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="lenderName">Lender Name</Label>
                  <Input
                    id="lenderName"
                    value={formData.lenderName}
                    onChange={(e) => handleInputChange('lenderName', e.target.value)}
                    placeholder="Type to search lenders"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="lenderPhone">Phone & Address</Label>
                  <Input
                    id="lenderPhone"
                    value={formData.lenderPhone}
                    onChange={(e) => handleInputChange('lenderPhone', e.target.value)}
                    placeholder="Select or type phone & address"
                  />
                </div>

                <div>
                  <Label htmlFor="amountLent">Amount Lent (₹)</Label>
                  <Input
                    id="amountLent"
                    type="number"
                    value={formData.amountLent}
                    onChange={(e) => handleInputChange('amountLent', e.target.value)}
                    placeholder="Enter amount lent"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <Label>Lent Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.lentDate ? format(formData.lentDate, 'dd/MM/yyyy') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.lentDate}
                        onSelect={(date) => handleInputChange('lentDate', date)}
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
                    placeholder="Additional notes (optional)"
                    rows={3}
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
          <CardTitle>Lender Transactions Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Lender</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount Lent</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Lent Date</th>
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
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {formatIndian(transaction.amountLent)}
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
        </CardContent>
      </Card>
    </div>
  );
};

export default LenderTransactions;