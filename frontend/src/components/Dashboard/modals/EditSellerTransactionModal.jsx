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
import { format, parseISO } from 'date-fns';

const leatherSources = [
  'Siwan Merchant',
  'Kolkata Merchant',
  'Siwan Dehat',
  'Siwan Local Chik',
  'Siwan Godown'
];

const EditSellerTransactionModal = ({ transaction, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    sellerName: `${transaction?.firstName || ''} ${transaction?.lastName || ''}`.trim(),
    leatherType: transaction?.type || 'Raw',
    quantity: transaction?.quantity?.toString() || '',
    categoryA: '',
    categoryK: '',
    footMeasurement: '',
    leatherSource: transaction?.leatherSource || '',
    purchaseDate: transaction?.purchaseDate ? parseISO(transaction.purchaseDate) : null,
    totalPrice: transaction?.price?.toString() || ''
  });

  React.useEffect(() => {
    if (transaction) {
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

  const handleSave = () => {
    if (!validateCategories()) {
      alert('❌ For Raw leather type, total categories must equal quantity');
      return;
    }

    const updatedTransaction = {
      ...transaction,
      firstName: formData.sellerName.split(' ')[0] || '',
      lastName: formData.sellerName.split(' ')[1] || '',
      type: formData.leatherType,
      quantity: parseFloat(formData.quantity) || 0,
      description: formData.leatherType === 'Raw' 
        ? `{A: ${formData.categoryA || 0}, K: ${formData.categoryK || 0}}`
        : `Foot: ${formData.footMeasurement || 0}`,
      price: parseFloat(formData.totalPrice) || 0,
      leatherSource: formData.leatherSource,
      purchaseDate: formData.purchaseDate ? format(formData.purchaseDate, 'yyyy-MM-dd') : transaction.purchaseDate,
      updatedOn: new Date().toISOString()
    };

    onSave(updatedTransaction);
    onClose();
  };

  if (!transaction) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Seller Transaction</DialogTitle>
          <DialogDescription>
            Transaction ID: {transaction.logId}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="sellerName">Seller Name</Label>
                <Input
                  id="sellerName"
                  value={formData.sellerName}
                  onChange={(e) => handleInputChange('sellerName', e.target.value)}
                  placeholder="Enter seller name"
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

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditSellerTransactionModal;