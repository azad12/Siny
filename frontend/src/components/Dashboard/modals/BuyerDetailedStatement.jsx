import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Badge } from '../../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { ShoppingCart, CreditCard, FileText, Calendar, AlertTriangle } from 'lucide-react';
import { mockBuyerTransactions, mockBuyerPayments, formatIndian } from '../../../mockData';
import { format, differenceInDays } from 'date-fns';

const BuyerDetailedStatement = ({ buyer, isOpen, onClose }) => {
  if (!buyer) return null;

  // Get all transactions for this buyer
  const buyerTransactions = mockBuyerTransactions.filter(t => 
    `${t.firstName} ${t.lastName}` === buyer.name
  );

  // Get all payments for this buyer
  const buyerPayments = mockBuyerPayments.filter(p => 
    `${p.firstName} ${p.lastName}` === buyer.name
  );

  // Calculate totals
  const totalTransactions = buyerTransactions.reduce((sum, t) => sum + t.price, 0);
  const totalPayments = buyerPayments.reduce((sum, p) => sum + p.paymentMade, 0);
  const remainingBalance = totalTransactions - totalPayments;

  // Calculate overdue information
  const today = new Date();
  const overdueTransactions = buyerTransactions.filter(t => 
    t.paymentDueDate && differenceInDays(today, new Date(t.paymentDueDate)) > 0
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-green-500" />
            Detailed Statement - {buyer.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-500" />
                  Total Sales
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatIndian(totalTransactions)}
                </div>
                <p className="text-sm text-slate-500">{buyerTransactions.length} transactions</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-500" />
                  Payments Received
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {formatIndian(totalPayments)}
                </div>
                <p className="text-sm text-slate-500">{buyerPayments.length} payments</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Outstanding</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatIndian(remainingBalance)}
                </div>
                <p className="text-sm text-slate-500">
                  {remainingBalance > 0 ? 'Amount Due' : 'Fully Paid'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  Overdue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {overdueTransactions.length}
                </div>
                <p className="text-sm text-slate-500">overdue transactions</p>
              </CardContent>
            </Card>
          </div>

          {/* Transactions Section */}
          <Card>
            <CardHeader>
              <CardTitle>Sale Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {buyerTransactions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sale Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Leather Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Due Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {buyerTransactions.map((transaction) => {
                        const isOverdue = transaction.paymentDueDate && 
                          differenceInDays(today, new Date(transaction.paymentDueDate)) > 0;
                        
                        return (
                          <tr key={transaction.logId} className="hover:bg-slate-50">
                            <td className="px-4 py-4 text-sm text-slate-600">
                              {format(new Date(transaction.saleDate), 'dd/MM/yyyy')}
                            </td>
                            <td className="px-4 py-4 text-sm text-slate-900">{transaction.logId}</td>
                            <td className="px-4 py-4 text-sm">
                              <Badge variant="outline">{transaction.type}</Badge>
                            </td>
                            <td className="px-4 py-4 text-sm text-slate-600">{transaction.quantity}</td>
                            <td className="px-4 py-4 text-sm text-slate-600">{transaction.description}</td>
                            <td className="px-4 py-4 text-sm font-semibold text-green-600">
                              {formatIndian(transaction.price)}
                            </td>
                            <td className="px-4 py-4 text-sm text-slate-600">
                              {transaction.paymentDueDate 
                                ? format(new Date(transaction.paymentDueDate), 'dd/MM/yyyy')
                                : 'N/A'}
                            </td>
                            <td className="px-4 py-4 text-sm">
                              {isOverdue ? (
                                <Badge className="bg-red-100 text-red-800">Overdue</Badge>
                              ) : remainingBalance <= 0 ? (
                                <Badge className="bg-green-100 text-green-800">Paid</Badge>
                              ) : (
                                <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })}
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
              {buyerPayments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Log ID</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Logged By</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {buyerPayments.map((payment) => (
                        <tr key={payment.logId} className="hover:bg-slate-50">
                          <td className="px-4 py-4 text-sm text-slate-600">
                            {format(new Date(payment.date), 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-900">{payment.logId}</td>
                          <td className="px-4 py-4 text-sm font-semibold text-blue-600">
                            {formatIndian(payment.paymentMade)}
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
                  <span className="text-slate-600">Total Sale Value:</span>
                  <span className="font-semibold text-green-600">{formatIndian(totalTransactions)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-slate-600">Total Payments Made:</span>
                  <span className="font-semibold text-blue-600">{formatIndian(totalPayments)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-300">
                  <span className="font-semibold text-slate-800">Outstanding Balance:</span>
                  <span className={`font-bold text-lg ${remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatIndian(remainingBalance)}
                  </span>
                </div>
                {overdueTransactions.length > 0 && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-red-500" />
                      <span className="font-semibold text-red-800">
                        {overdueTransactions.length} overdue transaction(s) requiring attention
                      </span>
                    </div>
                  </div>
                )}
                <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">
                    <strong>Statement Period:</strong> All time • 
                    <strong> Last Transaction:</strong> {buyerTransactions.length > 0 
                      ? format(new Date(buyerTransactions[0].saleDate), 'dd MMM yyyy') 
                      : 'None'} • 
                    <strong> Last Payment:</strong> {buyerPayments.length > 0 
                      ? format(new Date(buyerPayments[0].date), 'dd MMM yyyy') 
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

export default BuyerDetailedStatement;