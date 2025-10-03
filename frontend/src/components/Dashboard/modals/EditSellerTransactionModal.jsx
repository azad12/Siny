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

const leatherSources = [
  'Siwan Merchant',
  'Kolkata Merchant',
  'Siwan Dehat',
  'Siwan Local Chik',
  'Siwan Godown'
];

const EditSellerTransactionModal = ({ transaction, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    sellerName: '',
    sellerPhone: '',
    type: 'Raw',
    quantity: 0,
    categoryA: '',
    categoryK: '',
    footMeasurement: '',
    description: '',
    price: 0,
    leatherSource: '',
    purchaseDate: null,
    editReason: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  // Initialize form data when transaction changes
  useEffect(() => {
    if (transaction) {
      // Parse purchase date first
      let parsedPurchaseDate = null;
      if (transaction.purchaseDate) {
        try {
          parsedPurchaseDate = typeof transaction.purchaseDate === 'string' ? parseISO(transaction.purchaseDate) : new Date(transaction.purchaseDate);
          if (!isValid(parsedPurchaseDate)) {
            console.warn('Invalid purchase date:', transaction.purchaseDate);
            parsedPurchaseDate = null;
          }
        } catch (error) {
          console.error('Error parsing purchase date:', transaction.purchaseDate, error);
          parsedPurchaseDate = null;
        }
      }

      console.log('EditSellerTransactionModal: Date parsing result:', {
        originalDate: transaction.purchaseDate,
        parsedDate: parsedPurchaseDate,
        isValidDate: parsedPurchaseDate && isValid(parsedPurchaseDate)
      });

      setFormData({
        sellerName: transaction.sellerName || `${transaction.firstName} ${transaction.lastName}`,
        sellerPhone: transaction.sellerPhone || '',
        type: transaction.type || 'Raw',
        quantity: transaction.quantity || 0,
        categoryA: '',
        categoryK: '',
        footMeasurement: '',
        description: transaction.description || '',
        price: transaction.price || 0,
        leatherSource: transaction.leatherSource || '',
        purchaseDate: parsedPurchaseDate,
        editReason: ''
      });

      // Parse description to extract categoryA, categoryK, or footMeasurement
      if (transaction.description) {
        if (transaction.description.includes('{')) {
          // Parse categories like "{A: 60, K: 40}"
          const match = transaction.description.match(/\{A:\s*(\d+),\s*K:\s*(\d+)\}/);
          if (match) {
            setFormData(prev => ({
              ...prev,
              categoryA: match[1],
              categoryK: match[2]
            }));
          }
        } else if (transaction.description.includes('Foot:')) {
          // Parse foot measurement like "Foot: 25.5"
          const match = transaction.description.match(/Foot:\s*([\d.]+)/);
          if (match) {
            setFormData(prev => ({
              ...prev,
              footMeasurement: match[1]
            }));
          }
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
    if (formData.type === 'Raw') {
      // For Raw leather, check if categoryA + categoryK equals quantity
      const categoryA = parseInt(formData.categoryA) || 0;
      const categoryK = parseInt(formData.categoryK) || 0;
      const quantity = parseInt(formData.quantity) || 0;
      
      if (quantity > 0) {
        return (categoryA + categoryK) === quantity;
      }
    }
    return true; // For non-Raw leather types, no validation needed
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.editReason.trim()) {
      alert('Please provide a reason for editing this transaction.');
      return;
    }

    if (!validateCategories()) {
      alert('For Raw leather type, total categories in description must equal quantity');
      return;
    }

    try {
      setIsLoading(true);

      // Generate description based on leather type
      let description = '';
      if (formData.type === 'Raw') {
        description = `{A: ${formData.categoryA || 0}, K: ${formData.categoryK || 0}}`;
      } else {
        description = `Foot: ${formData.footMeasurement || 0}`;
      }

      const updatedTransaction = {
        logId: transaction.logId, // Include logId for API identification
        sellerId: transaction.sellerId,
        sellerName: formData.sellerName,
        sellerPhone: formData.sellerPhone,
        type: formData.type,
        quantity: parseInt(formData.quantity),
        description: description,
        price: parseFloat(formData.price),
        leatherSource: formData.leatherSource,
        purchaseDate: formData.purchaseDate ? format(formData.purchaseDate, 'yyyy-MM-dd') : transaction.purchaseDate,
        loggedBy: transaction.loggedBy || 'Current User',
        editReason: formData.editReason
      };

      await onSave(updatedTransaction);
      onClose();
      
    } catch (error) {
      console.error('Error updating transaction:', error);
      alert('Failed to update transaction. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!transaction) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Seller Transaction - {transaction.logId}</DialogTitle>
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
                  onChange={(e) => handleInputChange('sellerName', e.target.value)}
                  disabled
                  className="bg-slate-50"
                />
                <p className="text-xs text-slate-500 mt-1">Seller name cannot be changed</p>
              </div>

              <div>
                <Label htmlFor="sellerPhone">Phone</Label>
                <Input
                  id="sellerPhone"
                  value={formData.sellerPhone}
                  onChange={(e) => handleInputChange('sellerPhone', e.target.value)}
                  disabled
                  className="bg-slate-50"
                />
                <p className="text-xs text-slate-500 mt-1">Phone number is linked to registered seller and cannot be changed</p>
              </div>

              <div>
                <Label htmlFor="leatherType">Leather Type</Label>
                <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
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
                  required
                />
              </div>

              {/* Category fields based on leather type */}
              {formData.type === 'Raw' ? (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="categoryA">Category A</Label>
                    <Input
                      id="categoryA"
                      type="number"
                      value={formData.categoryA}
                      onChange={(e) => handleInputChange('categoryA', e.target.value)}
                      placeholder="0"
                      required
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
                      required
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1 col-span-2">
                    Category A + Category K must equal Quantity ({parseInt(formData.categoryA || 0) + parseInt(formData.categoryK || 0)} / {formData.quantity})
                  </p>
                </div>
              ) : (
                <div>
                  <Label htmlFor="footMeasurement">Foot Measurement</Label>
                  <Input
                    id="footMeasurement"
                    type="number"
                    step="0.1"
                    value={formData.footMeasurement}
                    onChange={(e) => handleInputChange('footMeasurement', e.target.value)}
                    placeholder="25.5"
                    required
                  />
                  <p className="text-xs text-slate-500 mt-1">Enter foot measurement for Blue/Finish leather</p>
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="price">Total Price (₹)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="leatherSource">Leather Source</Label>
                <Select value={formData.leatherSource} onValueChange={(value) => handleInputChange('leatherSource', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Leather Source" />
                  </SelectTrigger>
                  <SelectContent>
                    {leatherSources.map(source => (
                      <SelectItem key={source} value={source}>{source}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Purchase Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.purchaseDate ? format(formData.purchaseDate, 'dd/MM/yyyy') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.purchaseDate}
                      onSelect={(date) => handleInputChange('purchaseDate', date)}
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
                  placeholder="Please provide a reason for editing this transaction..."
                  required
                  rows={3}
                />
              </div>
            </div>
          </div>

          {!validateCategories() && formData.quantity && formData.description && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">
                ❌ For Raw leather type, total categories in description must equal quantity
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Transaction'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditSellerTransactionModal;