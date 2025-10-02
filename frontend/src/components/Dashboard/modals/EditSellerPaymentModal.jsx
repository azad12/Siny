import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

const EditSellerPaymentModal = ({ payment, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    sellerName: '',
    paymentAmount: '',
    paymentDate: null,
    assocMonth: '',
    leatherType: 'Raw',
    editReason: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  // Generate associated payment months (current and previous months)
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

  // Initialize form data when payment changes
  useEffect(() => {
    if (payment) {
      console.log('EditSellerPaymentModal: Initializing with payment:', payment);
      
      // Properly parse payment date using parseISO for date strings
      let paymentDate = null;
      if (payment.date) {
        try {
          // Handle both Date objects and ISO strings
          paymentDate = typeof payment.date === 'string' ? parseISO(payment.date) : new Date(payment.date);
          // Validate the date
          if (isNaN(paymentDate.getTime())) {
            console.warn('Invalid payment date:', payment.date);
            paymentDate = null;
          }
        } catch (error) {
          console.error('Error parsing payment date:', payment.date, error);
          paymentDate = null;
        }
      }
      
      // Parse associated month date
      let assocMonthDate = null;
      if (payment.assocMonth) {
        try {
          assocMonthDate = typeof payment.assocMonth === 'string' ? parseISO(payment.assocMonth) : new Date(payment.assocMonth);
          if (isNaN(assocMonthDate.getTime())) {
            console.warn('Invalid assoc month date:', payment.assocMonth);
            assocMonthDate = null;
          }
        } catch (error) {
          console.error('Error parsing assoc month date:', payment.assocMonth, error);
          assocMonthDate = null;
        }
      }
      
      setFormData({
        sellerName: payment.sellerName || `${payment.firstName} ${payment.lastName}`,
        paymentAmount: payment.paymentMade || '',
        paymentDate: paymentDate,
        assocMonth: assocMonthDate ? format(assocMonthDate, 'yyyy-MM-01') : '',
        leatherType: payment.leatherType || 'Raw',
        editReason: ''
      });
      
      console.log('EditSellerPaymentModal: Form data initialized:', {
        paymentDate: paymentDate,
        assocMonth: assocMonthDate,
        originalDate: payment.date,
        originalAssocMonth: payment.assocMonth
      });
    }
  }, [payment]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('EditSellerPaymentModal: Form submitted', { payment, formData });
    
    if (!formData.editReason.trim()) {
      alert('Please provide a reason for editing this payment.');
      return;
    }

    if (!formData.paymentAmount || !formData.paymentDate) {
      alert('Payment amount and date are required.');
      return;
    }

    try {
      setIsLoading(true);

      const updatedPayment = {
        logId: payment.logId, // Include logId for API call
        sellerId: payment.sellerId,
        sellerName: payment.sellerName,
        paymentMade: parseFloat(formData.paymentAmount),
        date: format(formData.paymentDate, 'yyyy-MM-dd'),
        leatherType: formData.leatherType,
        assocMonth: formData.assocMonth ? format(new Date(formData.assocMonth), 'yyyy-MM-dd') : payment.assocMonth,
        loggedBy: payment.loggedBy || 'Current User',
        editReason: formData.editReason
      };

      console.log('EditSellerPaymentModal: Calling onSave with:', updatedPayment);
      await onSave(updatedPayment);
      onClose();
      
    } catch (error) {
      console.error('Error updating payment:', error);
      alert('Failed to update payment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!payment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto z-50">
        <DialogHeader>
          <DialogTitle>Edit Seller Payment - {payment.logId}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="sellerName">Seller Name</Label>
                <Input
                  id="sellerName"
                  value={formData.sellerName}
                  disabled
                  className="bg-slate-50"
                />
                <p className="text-xs text-slate-500 mt-1">Seller name cannot be changed</p>
              </div>

              <div>
                <Label htmlFor="paymentAmount">Payment Made (₹)</Label>
                <Input
                  id="paymentAmount"
                  type="number"
                  step="0.01"
                  value={formData.paymentAmount}
                  onChange={(e) => handleInputChange('paymentAmount', e.target.value)}
                  required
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
                <Label htmlFor="editReason">Edit Reason *</Label>
                <Textarea
                  id="editReason"
                  value={formData.editReason}
                  onChange={(e) => handleInputChange('editReason', e.target.value)}
                  placeholder="Please provide a reason for editing this payment..."
                  required
                  rows={3}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Payment'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditSellerPaymentModal;