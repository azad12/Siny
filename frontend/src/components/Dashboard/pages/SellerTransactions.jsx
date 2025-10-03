import React, { useState, useEffect } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { CalendarIcon, Info, AlertCircle, Edit } from 'lucide-react';
import { formatIndian, sellerAPI, userAPI } from '../../../services/api';
import { format } from 'date-fns';
import EditSellerTransactionModal from '../modals/EditSellerTransactionModal';

// Leather sources from original mockData
const leatherSources = [
  'Siwan Merchant',
  'Kolkata Merchant',
  'Siwan Dehat',
  'Siwan Local Chik',
  'Siwan Godown'
];

const SellerTransactions = () => {
  const [formData, setFormData] = useState({
    sellerId: '',
    sellerName: '',
    sellerPhone: '',
    sellerAddress: '',
    leatherType: 'Raw',
    quantity: '',
    categoryA: '',
    categoryK: '',
    footMeasurement: '',
    leatherSource: '',
    purchaseDate: null,
    totalPrice: ''
  });
  const [status, setStatus] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [registeredSellers, setRegisteredSellers] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch registered sellers and transactions on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch all users to get registered sellers
        const [users, transactionsList] = await Promise.all([
          userAPI.getAllUsers(),
          sellerAPI.getTransactions()
        ]);

        // Filter users to get only sellers
        const sellers = users.filter(user => user.role === 'Seller');
        setRegisteredSellers(sellers);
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

  // Handle seller selection and auto-populate phone & address
  const handleSellerSelection = (sellerId) => {
    const selectedSeller = registeredSellers.find(seller => seller.id === sellerId);
    
    if (selectedSeller) {
      setFormData(prev => ({
        ...prev,
        sellerId: sellerId,
        sellerName: `${selectedSeller.firstName} ${selectedSeller.lastName}`,
        sellerPhone: selectedSeller.phone,
        sellerAddress: selectedSeller.address
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        sellerId: '',
        sellerName: '',
        sellerPhone: '',
        sellerAddress: ''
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
    if (!formData.sellerId || !formData.totalPrice || !formData.purchaseDate) {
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
        sellerId: formData.sellerId,
        sellerName: formData.sellerName,
        sellerPhone: formData.sellerPhone,
        type: formData.leatherType,
        quantity: parseInt(formData.quantity) || 0,
        description: formData.leatherType === 'Raw' 
          ? `{A: ${formData.categoryA || 0}, K: ${formData.categoryK || 0}}`
          : `Foot: ${formData.footMeasurement || 0}`,
        price: parseFloat(formData.totalPrice) || 0,
        leatherSource: formData.leatherSource,
        purchaseDate: format(formData.purchaseDate, 'yyyy-MM-dd'),
        loggedBy: 'Current User'
      };

      // Create transaction via API
      const newTransaction = await sellerAPI.createTransaction(transactionData);
      
      // Add to local state
      setTransactions([newTransaction, ...transactions]);
      setStatus('✅ Seller transaction logged successfully');
      
      // Reset form
      setFormData({
        sellerId: '',
        sellerName: '',
        sellerPhone: '',
        sellerAddress: '',
        leatherType: 'Raw',
        quantity: '',
        categoryA: '',
        categoryK: '',
        footMeasurement: '',
        leatherSource: '',
        purchaseDate: null,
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
      
      // Update via API using logId (updated backend to use logId instead of id)
      const transactionId = updatedTransaction.logId || editingTransaction.logId;
      console.log('SellerTransactions: handleSaveEdit called', { transactionId, updatedTransaction, editingTransaction });
      
      const updated = await sellerAPI.updateTransaction(transactionId, updatedTransaction);
      console.log('SellerTransactions: API response received:', updated);
      
      // Update local state using logId for matching
      setTransactions(prev => {
        const newTransactions = prev.map(t => {
          if (t.logId === updated.logId) {
            console.log('SellerTransactions: Updating transaction in state:', t.logId, 'OLD:', t, 'NEW:', updated);
            return updated;
          }
          return t;
        });
        console.log('SellerTransactions: Updated transactions array:', newTransactions);
        return newTransactions;
      });
      
      setStatus('✅ Transaction updated successfully and saved to database');
      setEditingTransaction(null);
      setIsEditModalOpen(false);
      
    } catch (error) {
      console.error('Error updating transaction:', error);
      setStatus('❌ Failed to update transaction. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Seller Purchase</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="sellerName">Seller Name</Label>
                  <Select value={formData.sellerId} onValueChange={handleSellerSelection} disabled={isLoading}>
                    <SelectTrigger>
                      <SelectValue placeholder={isLoading ? "Loading sellers..." : "Select a registered seller"} />
                    </SelectTrigger>
                    <SelectContent>
                      {registeredSellers.map(seller => (
                        <SelectItem key={seller.id} value={seller.id}>
                          {seller.firstName} {seller.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {registeredSellers.length === 0 && !isLoading && (
                    <p className="text-sm text-amber-600 mt-1">
                      No registered sellers found. Please register sellers first.
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="sellerPhone">Phone & Address</Label>
                  <div className="space-y-2">
                    <Input
                      id="sellerPhone"
                      value={formData.sellerPhone}
                      placeholder="Phone (auto-populated)"
                      disabled
                      className="bg-slate-50"
                    />
                    <Input
                      id="sellerAddress"
                      value={formData.sellerAddress}
                      placeholder="Address (auto-populated)"
                      disabled
                      className="bg-slate-50"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Phone & Address are auto-populated based on selected seller
                  </p>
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
          <CardTitle>Seller Transactions Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Seller Name</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Phone & Address</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Price</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Source</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged By</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged On</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {isLoading ? (
                  <tr>
                    <td colSpan="12" className="px-4 py-8 text-center text-slate-500">
                      <div className="animate-pulse">Loading transactions...</div>
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan="12" className="px-4 py-8 text-center text-slate-500">
                      No transactions found. Create your first seller transaction above.
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction) => (
                    <tr
                      key={transaction.id || transaction.logId}
                      className="hover:bg-slate-50 cursor-pointer group"
                      onDoubleClick={() => handleEditTransaction(transaction)}
                    >
                      <td className="px-3 py-4 text-sm text-slate-900 font-medium">{transaction.logId}</td>
                      <td className="px-3 py-4 text-sm text-slate-900">
                        {transaction.sellerName || `${transaction.firstName} ${transaction.lastName}`}
                      </td>
                      <td className="px-3 py-4 text-sm text-slate-600 max-w-xs">
                        <div className="truncate">{transaction.sellerPhone}</div>
                        <div className="text-xs text-slate-400 truncate">
                          {/* Address would come from seller data */}
                          {registeredSellers.find(s => s.id === transaction.sellerId)?.address || 'N/A'}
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
                        {new Date(transaction.purchaseDate).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-3 py-4 text-sm text-slate-600">{transaction.leatherSource}</td>
                      <td className="px-3 py-4 text-sm text-slate-600">{transaction.loggedBy}</td>
                      <td className="px-3 py-4 text-sm text-slate-600">
                        {new Date(transaction.loggedOn).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-3 py-4 text-sm text-slate-600">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditTransaction(transaction);
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <EditSellerTransactionModal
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

export default SellerTransactions;