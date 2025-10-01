import React, { useState, useEffect } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { CalendarIcon, Info, AlertCircle } from 'lucide-react';
import { formatIndian, buyerAPI, userAPI } from '../../../services/api';
import { format } from 'date-fns';
import EditBuyerPaymentModal from '../modals/EditBuyerPaymentModal';

const BuyerPayment = () => {
  const [formData, setFormData] = useState({
    buyerId: '',
    buyerName: '',
    buyerPhone: '',
    buyerAddress: '',
    paymentAmount: '',
    paymentDate: null
  });
  const [status, setStatus] = useState('');
  const [payments, setPayments] = useState([]);
  const [registeredBuyers, setRegisteredBuyers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Fetch registered buyers and payments on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch all users to get registered buyers and existing payments
        const [users, paymentsList] = await Promise.all([
          userAPI.getAllUsers(),
          buyerAPI.getPayments()
        ]);

        // Filter users to get only buyers
        const buyers = users.filter(user => user.role === 'Buyer');
        setRegisteredBuyers(buyers);
        setPayments(paymentsList);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.buyerId || !formData.paymentAmount || !formData.paymentDate) {
      setStatus('❌ Please fill all required fields');
      return;
    }

    if (parseFloat(formData.paymentAmount) <= 0) {
      setStatus('❌ Payment amount must be greater than zero');
      return;
    }

    try {
      setIsLoading(true);
      setStatus('');

      // Create payment data for API
      const paymentData = {
        buyerId: formData.buyerId,
        buyerName: formData.buyerName,
        paymentMade: parseFloat(formData.paymentAmount),
        date: format(formData.paymentDate, 'yyyy-MM-dd'),
        loggedBy: 'Current User'
      };

      // Create payment via API
      const newPayment = await buyerAPI.createPayment(paymentData);
      
      // Add to local state
      setPayments([newPayment, ...payments]);
      setStatus('✅ Buyer payment logged successfully');
      
      // Reset form
      setFormData({
        buyerId: '',
        buyerName: '',
        buyerPhone: '',
        buyerAddress: '',
        paymentAmount: '',
        paymentDate: null
      });

    } catch (error) {
      console.error('Error creating payment:', error);
      setStatus('❌ Failed to create payment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditPayment = (payment) => {
    setEditingPayment(payment);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (updatedPayment) => {
    try {
      setIsLoading(true);
      setStatus('');

      // Update payment in backend via API (use editingPayment.logId since modal might not include it)
      const paymentId = updatedPayment.logId || editingPayment.logId;
      console.log('BuyerPayment: handleSaveEdit called', { paymentId, updatedPayment, editingPayment });
      
      const savedPayment = await buyerAPI.updatePayment(paymentId, updatedPayment);
      
      // Update local state with the response from backend
      setPayments(prev => prev.map(p => 
        p.logId === savedPayment.logId ? savedPayment : p
      ));
      
      setStatus('✅ Payment updated successfully and saved to database');
      setEditingPayment(null);
      
    } catch (error) {
      console.error('Error updating payment:', error);
      setStatus('❌ Failed to update payment. Please try again.');
      
      // Don't close modal if there was an error, so user can retry
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Buyer Payment</CardTitle>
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
          <CardTitle>Buyer Payment Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Buyer</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Phone & Address</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Payment Made</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Payment Date</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged By</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged On</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-slate-500 uppercase">Edit Reason</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {payments.map((payment) => (
                  <tr
                    key={payment.logId}
                    className="hover:bg-slate-50 cursor-pointer"
                    onDoubleClick={() => handleEditPayment(payment)}
                  >
                    <td className="px-3 py-4 text-sm text-slate-900 font-medium">{payment.logId}</td>
                    <td className="px-3 py-4 text-sm text-slate-900">
                      {payment.buyerName}
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600 max-w-xs">
                      <div className="truncate">
                        {registeredBuyers.find(b => b.id === payment.buyerId)?.phone || 'N/A'}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {registeredBuyers.find(b => b.id === payment.buyerId)?.address || 'N/A'}
                      </div>
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600 font-medium">
                      {formatIndian(payment.paymentMade)}
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600">
                      {new Date(payment.date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600">{payment.loggedBy}</td>
                    <td className="px-3 py-4 text-sm text-slate-600">
                      {payment.loggedOn ? new Date(payment.loggedOn).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 'N/A'}
                    </td>
                    <td className="px-3 py-4 text-sm text-slate-600 max-w-xs">
                      <div className="truncate" title={payment.editReason}>
                        {payment.editReason || 'N/A'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Payment Modal */}
      <EditBuyerPaymentModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingPayment(null);
        }}
        payment={editingPayment}
        onSave={handleSaveEdit}
        registeredBuyers={registeredBuyers}
      />
    </div>
  );
};

export default BuyerPayment;