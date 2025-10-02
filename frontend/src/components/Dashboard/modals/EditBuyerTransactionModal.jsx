import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Textarea } from '../../ui/textarea';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { CalendarIcon, AlertCircle } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';

const EditBuyerTransactionModal = ({ transaction, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    buyerName: transaction?.buyerName || '',
    leatherType: transaction?.type || 'Raw',
    quantity: transaction?.quantity?.toString() || '',
    categoryA: '',
    categoryK: '',
    footMeasurement: '',
    saleDate: transaction?.saleDate ? parseISO(transaction.saleDate) : null,
    paymentDueDate: transaction?.paymentDueDate ? parseISO(transaction.paymentDueDate) : null,
    totalPrice: transaction?.price?.toString() || '',
    editReason: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    if (transaction) {
      console.log('EditBuyerTransactionModal: Transaction prop received:', transaction);
      
      // Clear any previous errors when new transaction is loaded
      setError('');
      
      // Properly parse transaction dates
      let saleDate = null;
      let paymentDueDate = null;
      
      if (transaction.saleDate) {
        try {
          saleDate = typeof transaction.saleDate === 'string' ? parseISO(transaction.saleDate) : new Date(transaction.saleDate);
          if (isNaN(saleDate.getTime())) {
            console.warn('Invalid sale date:', transaction.saleDate);
            saleDate = null;
          }
        } catch (error) {
          console.error('Error parsing sale date:', transaction.saleDate, error);
          saleDate = null;
        }
      }
      
      if (transaction.paymentDueDate) {
        try {
          paymentDueDate = typeof transaction.paymentDueDate === 'string' ? parseISO(transaction.paymentDueDate) : new Date(transaction.paymentDueDate);
          if (isNaN(paymentDueDate.getTime())) {
            console.warn('Invalid payment due date:', transaction.paymentDueDate);
            paymentDueDate = null;
          }
        } catch (error) {
          console.error('Error parsing payment due date:', transaction.paymentDueDate, error);
          paymentDueDate = null;
        }
      }

      // Set all form data when transaction changes
      setFormData({
        buyerName: transaction.buyerName || '',
        leatherType: transaction.type || 'Raw',
        quantity: transaction.quantity?.toString() || '',
        categoryA: '',
        categoryK: '',
        footMeasurement: '',
        saleDate: saleDate,
        paymentDueDate: paymentDueDate,
        totalPrice: transaction.price?.toString() || '',
        editReason: ''
      });
      
      console.log('EditBuyerTransactionModal: Date parsing results:', {
        saleDate: saleDate,
        paymentDueDate: paymentDueDate,
        originalSaleDate: transaction.saleDate,
        originalPaymentDueDate: transaction.paymentDueDate
      });

      // Parse description for categories
      if (transaction.description && transaction.description.includes('{')) {
        const match = transaction.description.match(/\{A:\s*(\d+),\s*K:\s*(\d+)\}/);
        if (match) {
          setFormData(prev => ({
            ...prev,
            categoryA: match[1],
            categoryK: match[2]
          }));
        }
      } else if (transaction.description && transaction.description.includes('Foot:')) {
        const match = transaction.description.match(/Foot:\s*([\d.]+)/);
        if (match) {
          setFormData(prev => ({
            ...prev,
            footMeasurement: match[1]
          }));
        }
      }
    }
  }, [transaction]);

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

  const handleSave = async () => {
    setError(''); // Clear previous errors
    
    if (!formData.editReason.trim()) {
      setError('Please provide a reason for editing this transaction.');
      return;
    }

    if (!validateCategories()) {
      setError('For Raw leather type, total categories must equal quantity.');
      return;
    }

    try {
      setIsLoading(true);

    const updatedTransaction = {
      logId: transaction.logId,
      buyerId: transaction.buyerId,
      buyerName: formData.buyerName,
      buyerPhone: transaction.buyerPhone,
      type: formData.leatherType,
      quantity: parseFloat(formData.quantity) || 0,
      description: formData.leatherType === 'Raw' 
        ? `{A: ${formData.categoryA || 0}, K: ${formData.categoryK || 0}}`
        : `Foot: ${formData.footMeasurement || 0}`,
      price: parseFloat(formData.totalPrice) || 0,
      saleDate: formData.saleDate ? format(formData.saleDate, 'yyyy-MM-dd') : transaction.saleDate,
      paymentDueDate: formData.paymentDueDate ? format(formData.paymentDueDate, 'yyyy-MM-dd') : transaction.paymentDueDate,
      loggedBy: transaction.loggedBy || 'Current User',
      editReason: formData.editReason,
      updatedOn: new Date().toISOString()
    };

      await onSave(updatedTransaction);
      onClose();
      
    } catch (error) {
      console.error('Error updating transaction:', error);
      setError('Failed to update transaction. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!transaction) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Buyer Transaction</DialogTitle>
          <DialogDescription>
            Transaction ID: {transaction.logId}
          </DialogDescription>
        </DialogHeader>
        
        {/* Error Display */}
        {error && (
          <div className="flex items-center p-3 border border-red-200 bg-red-50 text-red-700 rounded-md">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="buyerName">Buyer Name</Label>
                <Input
                  id="buyerName"
                  value={formData.buyerName}
                  onChange={(e) => handleInputChange('buyerName', e.target.value)}
                  placeholder="Enter buyer name"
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
                    <SelectItem value="Blue to Blue">Blue to Blue</SelectItem>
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
                <Label>Sale Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.saleDate ? format(formData.saleDate, 'dd/MM/yyyy') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.saleDate}
                      onSelect={(date) => handleInputChange('saleDate', date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label>Payment Due Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.paymentDueDate ? format(formData.paymentDueDate, 'dd/MM/yyyy') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.paymentDueDate}
                      onSelect={(date) => handleInputChange('paymentDueDate', date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label htmlFor="totalPrice">Total Price (₹)</Label>
                <Input
                  id="totalPrice"
                  type="number"
                  value={formData.totalPrice}
                  onChange={(e) => handleInputChange('totalPrice', e.target.value)}
                  placeholder="Enter total price"
                />
              </div>
            </div>
          </div>

          {/* Edit Reason Section */}
          <div>
            <Label htmlFor="editReason">Edit Reason *</Label>
            <Textarea
              id="editReason"
              value={formData.editReason}
              onChange={(e) => handleInputChange('editReason', e.target.value)}
              placeholder="Please provide a reason for editing this transaction..."
              required
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditBuyerTransactionModal;