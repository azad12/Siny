import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, Info, Upload } from 'lucide-react';
import { mockExpenses, expenseCategories, formatIndian, generateLogId } from '../../../mockData';
import { format } from 'date-fns';

const ClosedExpenses = () => {
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    date: null,
    assocMonth: '',
    commentary: '',
    receipt: null
  });
  const [status, setStatus] = useState('');
  const [expenses, setExpenses] = useState(mockExpenses);

  // Generate associated expense months
  const generateAssocMonths = () => {
    const months = [];
    const currentDate = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      months.push({
        value: format(date, 'yyyy-MM-01'),
        label: format(date, 'MMMM yyyy')
      });
    }
    
    return months;
  };

  const assocMonths = generateAssocMonths();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      receipt: file
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.category || !formData.amount || !formData.date) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (parseFloat(formData.amount) <= 0) {
      setStatus('❌ Amount must be greater than zero');
      return;
    }

    // Create new expense
    const newExpense = {
      logId: generateLogId('EX'),
      category: formData.category,
      amount: parseFloat(formData.amount),
      date: format(formData.date, 'yyyy-MM-dd'),
      assocMonth: formData.assocMonth,
      commentary: formData.commentary,
      receiptPath: formData.receipt ? formData.receipt.name : '',
      loggedBy: 'Current User',
      loggedOn: new Date().toISOString()
    };

    setExpenses([newExpense, ...expenses]);
    setStatus('✅ Closed expense logged successfully');
    
    // Reset form
    setFormData({
      category: '',
      amount: '',
      date: null,
      assocMonth: '',
      commentary: '',
      receipt: null
    });
    
    // Reset file input
    const fileInput = document.getElementById('receipt-upload');
    if (fileInput) fileInput.value = '';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Closed Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select expense category" />
                    </SelectTrigger>
                    <SelectContent>
                      {expenseCategories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => handleInputChange('amount', e.target.value)}
                    placeholder="Enter expense amount"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <Label>Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.date ? format(formData.date, 'dd/MM/yyyy') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.date}
                        onSelect={(date) => handleInputChange('date', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label htmlFor="assocMonth">Associated Expense Month</Label>
                  <Select value={formData.assocMonth} onValueChange={(value) => handleInputChange('assocMonth', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select associated month" />
                    </SelectTrigger>
                    <SelectContent>
                      {assocMonths.map(month => (
                        <SelectItem key={month.value} value={month.value}>
                          {month.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="commentary">Commentary</Label>
                  <Textarea
                    id="commentary"
                    value={formData.commentary}
                    onChange={(e) => handleInputChange('commentary', e.target.value)}
                    placeholder="Additional notes (optional)"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="receipt-upload">Upload Receipt (optional)</Label>
                  <div className="mt-1">
                    <label htmlFor="receipt-upload" className="flex items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-50">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-400" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">JPEG, PNG, PDF (MAX. 10MB)</p>
                        {formData.receipt && (
                          <p className="text-xs text-green-600 mt-2">{formData.receipt.name}</p>
                        )}
                      </div>
                    </label>
                    <input
                      id="receipt-upload"
                      type="file"
                      className="hidden"
                      accept=".jpeg,.jpg,.png,.pdf"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full">
                  Log Expense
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

      {/* Expenses Table */}
      <Card>
        <CardHeader>
          <CardTitle>Closed Expenses Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Assoc Month</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Commentary</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Receipt</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {expenses.map((expense) => (
                  <tr
                    key={expense.logId}
                    className="hover:bg-slate-50 cursor-pointer"
                    onDoubleClick={() => alert(`Edit expense ${expense.logId}`)}
                  >
                    <td className="px-4 py-4 text-sm text-slate-900">{expense.logId}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{expense.category}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {formatIndian(expense.amount)}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {new Date(expense.date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {expense.assocMonth ? new Date(expense.assocMonth).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : 'N/A'}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600 max-w-xs truncate">
                      {expense.commentary || 'N/A'}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {expense.receiptPath ? (
                        <span className="text-green-600">✓ Uploaded</span>
                      ) : (
                        <span className="text-gray-400">No receipt</span>
                      )}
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

export default ClosedExpenses;