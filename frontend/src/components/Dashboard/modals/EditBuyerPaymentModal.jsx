import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, AlertCircle } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

const EditBuyerPaymentModal = ({ payment, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    buyerName: '',
    paymentAmount: '',
    paymentDate: null,
    editReason: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Initialize form data when payment changes
  useEffect(() => {
    if (payment) {
      console.log('EditBuyerPaymentModal: Initializing with payment:', payment);
      
      // Properly parse payment date using parseISO for date strings
      let paymentDate = null;
      if (payment.date) {
        try {
          // Handle both Date objects and ISO strings
          paymentDate = typeof payment.date === 'string' ? parseISO(payment.date) : new Date(payment.date);
          // Validate the date
          if (!isValid(paymentDate)) {
            console.warn('Invalid payment date:', payment.date);
            paymentDate = null;
          }
        } catch (error) {
          console.error('Error parsing payment date:', payment.date, error);
          paymentDate = null;
        }
      }
      
      setFormData({
        buyerName: payment.buyerName || '',
        paymentAmount: payment.paymentMade || '',
        paymentDate: paymentDate,
        editReason: ''
      });
      
      console.log('EditBuyerPaymentModal: Form data initialized:', {
        paymentDate: paymentDate,
        originalDate: payment.date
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
    
    setError(''); // Clear previous errors
    console.log('EditBuyerPaymentModal: Form submitted', { payment, formData });
    
    if (!formData.editReason.trim()) {
      setError('Please provide a reason for editing this payment.');
      return;
    }

    if (!formData.paymentAmount || !formData.paymentDate) {
      setError('Payment amount and date are required.');
      return;
    }

    try {
      setIsLoading(true);

      const updatedPayment = {
        logId: payment.logId, // Include logId for API call
        buyerId: payment.buyerId,
        buyerName: payment.buyerName,
        paymentMade: parseFloat(formData.paymentAmount),
        date: format(formData.paymentDate, 'yyyy-MM-dd'),
        loggedBy: payment.loggedBy || 'Current User',
        editReason: formData.editReason
      };

      console.log('EditBuyerPaymentModal: Calling onSave with:', updatedPayment);
      await onSave(updatedPayment);
      onClose();
      
    } catch (error) {
      console.error('Error updating payment:', error);
      setError('Failed to update payment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!payment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent key={payment?.logId} className="max-w-2xl max-h-[90vh] overflow-y-auto z-50">
        <DialogHeader>
          <DialogTitle>Edit Buyer Payment - {payment.logId}</DialogTitle>
        </DialogHeader>
        
        {/* Error Display */}
        {error && (
          <div className="flex items-center p-3 border border-red-200 bg-red-50 text-red-700 rounded-md">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="buyerName">Buyer Name</Label>
                <Input
                  id="buyerName"
                  value={formData.buyerName}
                  disabled
                  className="bg-slate-50"
                />
                <p className="text-xs text-slate-500 mt-1">Buyer name cannot be changed</p>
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
                      {(() => {
                        console.log('BuyerPayment UI Render Debug:', { 
                          paymentDate: formData.paymentDate, 
                          hasDate: !!formData.paymentDate,
                          type: typeof formData.paymentDate,
                          isValid: formData.paymentDate && isValid(formData.paymentDate)
                        });
                        
                        if (formData.paymentDate && isValid(formData.paymentDate)) {
                          try {
                            return format(formData.paymentDate, 'dd/MM/yyyy');
                          } catch (error) {
                            console.error('Date formatting error:', error);
                            return formData.paymentDate.toLocaleDateString('en-GB');
                          }
                        }
                        return 'Pick a date';
                      })()}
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

export default EditBuyerPaymentModal;