import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Badge } from '../../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Building2, CreditCard, FileText, Calendar } from 'lucide-react';
import { mockSellerTransactions, mockSellerPayments, formatIndian } from '../../../mockData';
import { format } from 'date-fns';

const SellerDetailedStatement = ({ seller, isOpen, onClose }) => {
  if (!seller) return null;

  // Get all transactions for this seller
  const sellerTransactions = mockSellerTransactions.filter(t => 
    `${t.firstName} ${t.lastName}` === seller.name
  );

  // Get all payments for this seller
  const sellerPayments = mockSellerPayments.filter(p => 
    `${p.firstName} ${p.lastName}` === seller.name
  );

  // Calculate totals
  const totalTransactions = sellerTransactions.reduce((sum, t) => sum + t.price, 0);
  const totalPayments = sellerPayments.reduce((sum, p) => sum + p.paymentMade, 0);
  const remainingBalance = totalTransactions - totalPayments;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-500" />
            Detailed Statement - {seller.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-500" />
                  Total Purchases
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {formatIndian(totalTransactions)}
                </div>
                <p className="text-sm text-slate-500">{sellerTransactions.length} transactions</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-green-500" />
                  Total Payments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatIndian(totalPayments)}
                </div>
                <p className="text-sm text-slate-500">{sellerPayments.length} payments</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Outstanding Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatIndian(remainingBalance)}
                </div>
                <p className="text-sm text-slate-500">
                  {remainingBalance > 0 ? 'Amount Due' : 'Overpaid'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Transactions Section */}
          <Card>
            <CardHeader>
              <CardTitle>Purchase Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {sellerTransactions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Leather Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Source</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {sellerTransactions.map((transaction) => (
                        <tr key={transaction.logId} className="hover:bg-slate-50">
                          <td className="px-4 py-4 text-sm text-slate-600">
                            {format(new Date(transaction.purchaseDate), 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-900">{transaction.logId}</td>
                          <td className="px-4 py-4 text-sm">
                            <Badge variant="outline">{transaction.type}</Badge>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">{transaction.quantity}</td>
                          <td className="px-4 py-4 text-sm text-slate-600">{transaction.description}</td>
                          <td className="px-4 py-4 text-sm font-semibold text-blue-600">
                            {formatIndian(transaction.price)}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">{transaction.leatherSource}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-slate-500 py-4">No transactions found</p>
              )}
            </CardContent>
          </Card>

          {/* Payments Section */}
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            <CardContent>
              {sellerPayments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Leather Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Associated Month</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged By</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {sellerPayments.map((payment) => (
                        <tr key={payment.logId} className="hover:bg-slate-50">
                          <td className="px-4 py-4 text-sm text-slate-600">
                            {format(new Date(payment.date), 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-900">{payment.logId}</td>
                          <td className="px-4 py-4 text-sm font-semibold text-green-600">
                            {formatIndian(payment.paymentMade)}
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <Badge variant="outline">{payment.leatherType}</Badge>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">
                            {payment.assocMonth ? format(new Date(payment.assocMonth), 'MMM yyyy') : 'N/A'}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">{payment.loggedBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-slate-500 py-4">No payments found</p>
              )}
            </CardContent>
          </Card>

          {/* Summary Statement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-500" />
                Account Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-slate-600">Total Purchase Value:</span>
                  <span className="font-semibold text-blue-600">{formatIndian(totalTransactions)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-slate-600">Total Payments Received:</span>
                  <span className="font-semibold text-green-600">{formatIndian(totalPayments)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-300">
                  <span className="font-semibold text-slate-800">Outstanding Balance:</span>
                  <span className={`font-bold text-lg ${remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatIndian(remainingBalance)}
                  </span>
                </div>
                <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">
                    <strong>Statement Period:</strong> All time • 
                    <strong> Last Transaction:</strong> {sellerTransactions.length > 0 
                      ? format(new Date(sellerTransactions[0].purchaseDate), 'dd MMM yyyy') 
                      : 'None'} • 
                    <strong> Last Payment:</strong> {sellerPayments.length > 0 
                      ? format(new Date(sellerPayments[0].date), 'dd MMM yyyy') 
                      : 'None'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SellerDetailedStatement;