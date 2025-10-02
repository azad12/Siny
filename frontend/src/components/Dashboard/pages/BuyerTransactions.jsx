import React, { useState, useEffect } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { CalendarIcon, Info, AlertCircle } from 'lucide-react';
import { formatIndian, userAPI, buyerAPI } from '../../../services/api';
import { format } from 'date-fns';
import EditBuyerTransactionModal from '../modals/EditBuyerTransactionModal';

const BuyerTransactions = () => {
  const [formData, setFormData] = useState({
    buyerId: '',
    buyerName: '',
    buyerPhone: '',
    buyerAddress: '',
    leatherType: 'Raw',
    quantity: '',
    categoryA: '',
    categoryK: '',
    footMeasurement: '',
    saleDate: null,
    paymentDueDate: null,
    totalPrice: ''
  });
  const [status, setStatus] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [registeredBuyers, setRegisteredBuyers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Fetch registered buyers and transactions on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch all users to get registered buyers
        const [users, transactionsList] = await Promise.all([
          userAPI.getAllUsers(),
          buyerAPI.getTransactions()
        ]);

        // Filter users to get only buyers
        const buyers = users.filter(user => user.role === 'Buyer');
        setRegisteredBuyers(buyers);
        setTransactions(transactionsList);

      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle buyer selection and auto-populate phone & address
  const handleBuyerSelection = (buyerId) => {
    const selectedBuyer = registeredBuyers.find(buyer => buyer.id === buyerId);
    
    if (selectedBuyer) {
      setFormData(prev => ({
        ...prev,
        buyerId: buyerId,
        buyerName: `${selectedBuyer.firstName} ${selectedBuyer.lastName}`,
        buyerPhone: selectedBuyer.phone,
        buyerAddress: selectedBuyer.address
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        buyerId: '',
        buyerName: '',
        buyerPhone: '',
        buyerAddress: ''
      }));
    }
  };

  const validateCategories = () => {
    if (formData.leatherType === 'Raw') {
      const totalCategories = (parseFloat(formData.categoryA) || 0) + (parseFloat(formData.categoryK) || 0);
      const quantity = parseFloat(formData.quantity) || 0;
      return totalCategories === quantity;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.buyerId || !formData.totalPrice || !formData.saleDate) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (!validateCategories()) {
      setStatus('❌ For Raw leather type, total categories must equal quantity');
      return;
    }

    try {
      setIsLoading(true);
      setStatus('');

      // Create transaction data for API
      const transactionData = {
        buyerId: formData.buyerId,
        buyerName: formData.buyerName,
        buyerPhone: formData.buyerPhone,
        type: formData.leatherType,
        quantity: parseFloat(formData.quantity) || 0,
        description: formData.leatherType === 'Raw' 
          ? `{A: ${formData.categoryA || 0}, K: ${formData.categoryK || 0}}`
          : `Foot: ${formData.footMeasurement || 0}`,
        price: parseFloat(formData.totalPrice) || 0,
        saleDate: format(formData.saleDate, 'yyyy-MM-dd'),
        paymentDueDate: formData.paymentDueDate ? format(formData.paymentDueDate, 'yyyy-MM-dd') : null,
        loggedBy: 'Current User'
      };

      // Create transaction via API
      const newTransaction = await buyerAPI.createTransaction(transactionData);
      
      // Add to local state
      setTransactions([newTransaction, ...transactions]);
      setStatus('✅ Buyer transaction logged successfully');
      
      // Reset form
      setFormData({
        buyerId: '',
        buyerName: '',
        buyerPhone: '',
        buyerAddress: '',
        leatherType: 'Raw',
        quantity: '',
        categoryA: '',
        categoryK: '',
        footMeasurement: '',
        saleDate: null,
        paymentDueDate: null,
        totalPrice: ''
      });

    } catch (error) {
      console.error('Error creating transaction:', error);
      setStatus('❌ Failed to create transaction. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (updatedTransaction) => {
    try {
      setIsLoading(true);
      setStatus('');

      // Update transaction in backend via API using logId
      const transactionId = updatedTransaction.logId || editingTransaction.logId;
      console.log('BuyerTransactions: handleSaveEdit called', { transactionId, updatedTransaction, editingTransaction });
      
      const savedTransaction = await buyerAPI.updateTransaction(transactionId, updatedTransaction);
      console.log('BuyerTransactions: API response received:', savedTransaction);
      
      // Update local state with the response from backend
      setTransactions(prev => {
        const updated = prev.map(t => {
          if (t.logId === savedTransaction.logId) {
            console.log('BuyerTransactions: Updating transaction:', t.logId, 'with:', savedTransaction);
            return savedTransaction;
          }
          return t;
        });
        console.log('BuyerTransactions: New transactions array:', updated);
        return updated;
      });
      
      setStatus('✅ Transaction updated successfully and saved to database');
      setEditingTransaction(null);
      setIsEditModalOpen(false);
      
    } catch (error) {
      console.error('Error updating transaction:', error);
      setStatus('❌ Failed to update transaction. Please try again.');
      
      // Don't close modal if there was an error, so user can retry
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Buyer Purchase</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="buyerName">Buyer Name</Label>
                  {isLoading ? (
                    <div className="flex items-center justify-center p-2 border rounded-md bg-gray-50">
                      <div className="text-sm text-gray-600">Loading buyers...</div>
                    </div>
                  ) : error ? (
                    <div className="flex items-center p-2 border rounded-md bg-red-50 text-red-600">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      <span className="text-sm">{error}</span>
                    </div>
                  ) : (
                    <Select 
                      value={formData.buyerId} 
                      onValueChange={handleBuyerSelection}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a registered buyer" />
                      </SelectTrigger>
                      <SelectContent>
                        {registeredBuyers.length === 0 ? (
                          <SelectItem value="" disabled>
                            No registered buyers found
                          </SelectItem>
                        ) : (
                          registeredBuyers.map((buyer) => (
                            <SelectItem key={buyer.id} value={buyer.id}>
                              {buyer.firstName} {buyer.lastName}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div>
                  <Label htmlFor="buyerPhone">Phone & Address</Label>
                  <Input
                    id="buyerPhone"
                    value={`${formData.buyerPhone}${formData.buyerAddress ? ` | ${formData.buyerAddress}` : ''}`}
                    placeholder="Auto-populated when buyer is selected"
                    readOnly
                    className="bg-gray-50 text-gray-700"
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
                    required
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
          <CardTitle>Buyer Transactions Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Buyer</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Phone & Address</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Price</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sale Date</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Due Date</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged By</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged On</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Edit Reason</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {transactions.map((transaction) => (
                  <tr
                    key={transaction.logId}
                    className="hover:bg-slate-50 cursor-pointer"
                    onDoubleClick={() => handleEditTransaction(transaction)}
                  >
                    <td className="px-3 py-4 text-sm text-slate-900 font-medium">{transaction.logId}</td>
                    <td className="px-3 py-4 text-sm text-slate-900">
                      {transaction.buyerName}
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600 max-w-xs">
                      <div className="truncate">
                        {registeredBuyers.find(b => b.id === transaction.buyerId)?.phone || transaction.buyerPhone || 'N/A'}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {registeredBuyers.find(b => b.id === transaction.buyerId)?.address || 'N/A'}
                      </div>
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600">{transaction.type}</td>
                    <td className="px-3 py-4 text-sm text-slate-600">{transaction.quantity}</td>
                    <td className="px-3 py-4 text-sm text-slate-600 max-w-xs">
                      <div className="truncate" title={transaction.description}>
                        {transaction.description}
                      </div>
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600 font-medium">{formatIndian(transaction.price)}</td>
                    <td className="px-3 py-4 text-sm text-slate-600">
                      {new Date(transaction.saleDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600">
                      {transaction.paymentDueDate ? new Date(transaction.paymentDueDate).toLocaleDateString('en-IN') : 'N/A'}
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600">{transaction.loggedBy}</td>
                    <td className="px-3 py-4 text-sm text-slate-600">
                      {transaction.loggedOn ? new Date(transaction.loggedOn).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 'N/A'}
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600 max-w-xs">
                      <div className="truncate" title={transaction.editReason}>
                        {transaction.editReason || 'N/A'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <EditBuyerTransactionModal
        transaction={editingTransaction}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveEdit}
      />
    </div>
  );
};

export default BuyerTransactions;