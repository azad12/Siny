import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, Info, Settings } from 'lucide-react';
import { formatIndian, generateLogId } from '../../../mockData';
import { format } from 'date-fns';

const TanningTransactions = () => {
  const [formData, setFormData] = useState({
    tannerName: '',
    tannerPhone: '',
    leatherType: 'Raw',
    quantity: '',
    categoryA: '',
    categoryK: '',
    footMeasurement: '',
    tanningCharges: '',
    tanningDate: null,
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

  const validateCategories = () => {
    if (formData.leatherType === 'Raw') {
      const totalCategories = (parseFloat(formData.categoryA) || 0) + (parseFloat(formData.categoryK) || 0);
      const quantity = parseFloat(formData.quantity) || 0;
      return totalCategories === quantity;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.tannerName || !formData.tanningCharges || !formData.tanningDate || !formData.quantity) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (parseFloat(formData.tanningCharges) <= 0) {
      setStatus('❌ Tanning charges must be greater than zero');
      return;
    }

    if (!validateCategories()) {
      setStatus('❌ For Raw leather type, total categories must equal quantity');
      return;
    }

    // Create new tanning transaction
    const newTransaction = {
      logId: generateLogId('TN'),
      tannerId: `TN${Date.now()}`,
      firstName: formData.tannerName.split(' ')[0] || '',
      lastName: formData.tannerName.split(' ')[1] || '',
      leatherType: formData.leatherType,
      quantity: parseFloat(formData.quantity),
      description: formData.leatherType === 'Raw' 
        ? `{A: ${formData.categoryA || 0}, K: ${formData.categoryK || 0}}`
        : `Foot: ${formData.footMeasurement || 0}`,
      tanningCharges: parseFloat(formData.tanningCharges),
      date: format(formData.tanningDate, 'yyyy-MM-dd'),
      comment: formData.comment,
      loggedBy: 'Current User',
      loggedOn: new Date().toISOString()
    };

    setTransactions([newTransaction, ...transactions]);
    setStatus('✅ Tanning transaction logged successfully');
    
    // Reset form
    setFormData({
      tannerName: '',
      tannerPhone: '',
      leatherType: 'Raw',
      quantity: '',
      categoryA: '',
      categoryK: '',
      footMeasurement: '',
      tanningCharges: '',
      tanningDate: null,
      comment: ''
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-500" />
            Log Tanning Transaction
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
                  <Label htmlFor="leatherType">Leather Type</Label>
                  <Select value={formData.leatherType} onValueChange={(value) => handleInputChange('leatherType', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Raw">Raw</SelectItem>
                      <SelectItem value="Blue">Blue</SelectItem>
                      <SelectItem value="Finish">Finish</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => handleInputChange('quantity', e.target.value)}
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                {formData.leatherType === 'Raw' && (
                  <div className="space-y-4">
                    <h4 className="font-semibold">Category Breakup</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="categoryA">Category A</Label>
                        <Input
                          id="categoryA"
                          type="number"
                          value={formData.categoryA}
                          onChange={(e) => handleInputChange('categoryA', e.target.value)}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <Label htmlFor="categoryK">Category K</Label>
                        <Input
                          id="categoryK"
                          type="number"
                          value={formData.categoryK}
                          onChange={(e) => handleInputChange('categoryK', e.target.value)}
                          placeholder="0"
                        />
                      </div>
                    </div>
                    {!validateCategories() && formData.quantity && (formData.categoryA || formData.categoryK) && (
                      <p className="text-red-600 text-sm">
                        ❌ Total categories must equal quantity
                      </p>
                    )}
                  </div>
                )}

                {(formData.leatherType === 'Blue' || formData.leatherType === 'Finish') && (
                  <div>
                    <Label htmlFor="footMeasurement">Foot Measurement</Label>
                    <Input
                      id="footMeasurement"
                      type="number"
                      step="0.01"
                      value={formData.footMeasurement}
                      onChange={(e) => handleInputChange('footMeasurement', e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                )}
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="tanningCharges">Tanning Charges (₹)</Label>
                  <Input
                    id="tanningCharges"
                    type="number"
                    value={formData.tanningCharges}
                    onChange={(e) => handleInputChange('tanningCharges', e.target.value)}
                    placeholder="Enter tanning charges"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <Label>Tanning Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.tanningDate ? format(formData.tanningDate, 'dd/MM/yyyy') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.tanningDate}
                        onSelect={(date) => handleInputChange('tanningDate', date)}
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
                    placeholder="Tanning details, quality notes, etc. (optional)"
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
          <CardTitle>Tanning Transactions Log</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Settings className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <p>No tanning transactions recorded yet.</p>
              <p className="text-sm">Add your first tanning transaction using the form above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Tanner</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Charges</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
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
                      <td className="px-4 py-4 text-sm text-slate-600">{transaction.leatherType}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{transaction.quantity}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{transaction.description}</td>
                      <td className="px-4 py-4 text-sm font-semibold text-blue-600">
                        {formatIndian(transaction.tanningCharges)}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {new Date(transaction.date).toLocaleDateString('en-IN')}
                      </td>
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

export default TanningTransactions;