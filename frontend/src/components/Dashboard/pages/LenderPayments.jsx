import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, Info } from 'lucide-react';
import { mockLenderPayments, formatIndian, generateLogId } from '../../../mockData';
import { format } from 'date-fns';

const LenderPayments = () => {
  const [formData, setFormData] = useState({
    lenderName: '',
    lenderPhone: '',
    paymentAmount: '',
    paymentDate: null,
    assocMonth: '',
    comment: ''
  });
  const [status, setStatus] = useState('');
  const [payments, setPayments] = useState(mockLenderPayments);

  // Generate associated payment months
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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.lenderName || !formData.paymentAmount || !formData.paymentDate) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (parseFloat(formData.paymentAmount) <= 0) {
      setStatus('❌ Payment amount must be greater than zero');
      return;
    }

    // Create new lender payment
    const newPayment = {
      logId: generateLogId('LP'),
      lenderId: `L${Date.now()}`,
      firstName: formData.lenderName.split(' ')[0] || '',
      lastName: formData.lenderName.split(' ')[1] || '',
      paymentMade: parseFloat(formData.paymentAmount),
      date: format(formData.paymentDate, 'yyyy-MM-dd'),
      assocMonth: formData.assocMonth,
      comment: formData.comment,
      loggedBy: 'Current User',
      loggedOn: new Date().toISOString()
    };

    setPayments([newPayment, ...payments]);
    setStatus('✅ Lender payment logged successfully');
    
    // Reset form
    setFormData({
      lenderName: '',
      lenderPhone: '',
      paymentAmount: '',
      paymentDate: null,
      assocMonth: '',
      comment: ''
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Lender Payment</CardTitle>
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
                  <Label htmlFor="paymentAmount">Payment Made (₹)</Label>
                  <Input
                    id="paymentAmount"
                    type="number"
                    value={formData.paymentAmount}
                    onChange={(e) => handleInputChange('paymentAmount', e.target.value)}
                    placeholder="Enter payment amount"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <Label>Payment Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.paymentDate ? format(formData.paymentDate, 'dd/MM/yyyy') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.paymentDate}
                        onSelect={(date) => handleInputChange('paymentDate', date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label htmlFor="assocMonth">Associated Payment Month</Label>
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

                <div>
                  <Label htmlFor="comment">Comment</Label>
                  <Textarea
                    id="comment"
                    value={formData.comment}
                    onChange={(e) => handleInputChange('comment', e.target.value)}
                    placeholder="Additional notes (optional)"
                    rows={2}
                  />
                </div>

                <Button type="submit" className="w-full">
                  Log Payment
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

      {/* Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lender Payments Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Lender</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Payment Made</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Payment Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Assoc Month</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Comment</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged By</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {payments.map((payment) => (
                  <tr
                    key={payment.logId}
                    className="hover:bg-slate-50 cursor-pointer"
                    onDoubleClick={() => alert(`Edit payment ${payment.logId}`)}
                  >
                    <td className="px-4 py-4 text-sm text-slate-900">{payment.logId}</td>
                    <td className="px-4 py-4 text-sm text-slate-900">
                      {payment.firstName} {payment.lastName}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {formatIndian(payment.paymentMade)}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {new Date(payment.date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {payment.assocMonth ? new Date(payment.assocMonth).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : 'N/A'}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600 max-w-xs truncate">
                      {payment.comment || 'N/A'}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{payment.loggedBy}</td>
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

export default LenderPayments;