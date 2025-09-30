import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, Info, CreditCard, Settings } from 'lucide-react';
import { formatIndian, generateLogId } from '../../../mockData';
import { format } from 'date-fns';

const TanningPayments = () => {
  const [formData, setFormData] = useState({
    tannerName: '',
    tannerPhone: '',
    paymentAmount: '',
    paymentDate: null,
    comment: ''
  });
  const [status, setStatus] = useState('');
  const [payments, setPayments] = useState([]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.tannerName || !formData.paymentAmount || !formData.paymentDate) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (parseFloat(formData.paymentAmount) <= 0) {
      setStatus('❌ Payment amount must be greater than zero');
      return;
    }

    // Create new tanning payment
    const newPayment = {
      logId: generateLogId('TNP'),
      tannerId: `TN${Date.now()}`,
      firstName: formData.tannerName.split(' ')[0] || '',
      lastName: formData.tannerName.split(' ')[1] || '',
      paymentMade: parseFloat(formData.paymentAmount),
      date: format(formData.paymentDate, 'yyyy-MM-dd'),
      comment: formData.comment,
      loggedBy: 'Current User',
      loggedOn: new Date().toISOString()
    };

    setPayments([newPayment, ...payments]);
    setStatus('✅ Tanning payment logged successfully');
    
    // Reset form
    setFormData({
      tannerName: '',
      tannerPhone: '',
      paymentAmount: '',
      paymentDate: null,
      comment: ''
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Settings className="w-5 h-5 text-blue-500" />
              <CreditCard className="w-5 h-5 text-green-500" />
            </div>
            Log Tanning Payment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="tannerName">Tanner Name</Label>
                  <Input
                    id="tannerName"
                    value={formData.tannerName}
                    onChange={(e) => handleInputChange('tannerName', e.target.value)}
                    placeholder="Type to search tanners"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="tannerPhone">Phone & Address</Label>
                  <Input
                    id="tannerPhone"
                    value={formData.tannerPhone}
                    onChange={(e) => handleInputChange('tannerPhone', e.target.value)}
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
                  <Label htmlFor="comment">Comment</Label>
                  <Textarea
                    id="comment"
                    value={formData.comment}
                    onChange={(e) => handleInputChange('comment', e.target.value)}
                    placeholder="Payment method, advance/final, etc. (optional)"
                    rows={4}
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
          <CardTitle>Tanning Payments Log</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Settings className="w-12 h-12 text-slate-400" />
                <CreditCard className="w-12 h-12 text-slate-400" />
              </div>
              <p>No tanning payments recorded yet.</p>
              <p className="text-sm">Add your first tanning payment using the form above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Tanner</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Payment Made</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Payment Date</th>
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
                      <td className="px-4 py-4 text-sm font-semibold text-green-600">
                        {formatIndian(payment.paymentMade)}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {new Date(payment.date).toLocaleDateString('en-IN')}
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
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TanningPayments;