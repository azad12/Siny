import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Badge } from '../../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { ShoppingCart, CreditCard, FileText, Calendar, AlertTriangle } from 'lucide-react';
import { mockBuyerTransactions, mockBuyerPayments, formatIndian } from '../../../mockData';
import { format, differenceInDays, parseISO } from 'date-fns';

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

  // Create chronological statement entries
  const statementEntries = [];

  // Add transactions as debits (they owe us money)
  buyerTransactions.forEach(transaction => {
    const dueDate = transaction.paymentDueDate ? new Date(transaction.paymentDueDate) : null;
    const isOverdue = dueDate && differenceInDays(new Date(), dueDate) > 0;
    
    statementEntries.push({
      date: new Date(transaction.saleDate),
      dateStr: transaction.saleDate,
      type: 'Sale',
      description: `Sale - ${transaction.type} Leather (Qty: ${transaction.quantity}) - ${transaction.description}`,
      reference: transaction.logId,
      debit: transaction.price,
      credit: 0,
      dueDate: transaction.paymentDueDate,
      leatherType: transaction.type,
      isOverdue
    });
  });

  // Add payments as credits (reduces what they owe)
  buyerPayments.forEach(payment => {
    statementEntries.push({
      date: new Date(payment.date),
      dateStr: payment.date,
      type: 'Payment',
      description: `Payment Received`,
      reference: payment.logId,
      debit: 0,
      credit: payment.paymentMade,
      leatherType: 'Payment'
    });
  });

  // Sort entries by date (oldest first)
  statementEntries.sort((a, b) => a.date - b.date);

  // Calculate running balance
  let runningBalance = 0;
  statementEntries.forEach(entry => {
    runningBalance += entry.debit - entry.credit;
    entry.balance = runningBalance;
  });

  const totalDebits = statementEntries.reduce((sum, entry) => sum + entry.debit, 0);
  const totalCredits = statementEntries.reduce((sum, entry) => sum + entry.credit, 0);
  const finalBalance = totalDebits - totalCredits;
  
  // Calculate overdue information
  const today = new Date();
  const overdueEntries = statementEntries.filter(entry => entry.isOverdue);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-green-500" />
            Account Statement - {buyer.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Account Summary Header */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-500" />
                Account Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-sm text-green-600 font-medium">Total Sales</div>
                  <div className="text-xl font-bold text-green-700">{formatIndian(totalDebits)}</div>
                  <div className="text-xs text-green-500">{buyerTransactions.length} transactions</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-sm text-blue-600 font-medium">Payments Received</div>
                  <div className="text-xl font-bold text-blue-700">{formatIndian(totalCredits)}</div>
                  <div className="text-xs text-blue-500">{buyerPayments.length} payments</div>
                </div>
                <div className={`text-center p-3 rounded-lg ${finalBalance > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                  <div className={`text-sm font-medium ${finalBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    Outstanding Balance
                  </div>
                  <div className={`text-xl font-bold ${finalBalance > 0 ? 'text-red-700' : 'text-green-700'}`}>
                    {formatIndian(Math.abs(finalBalance))}
                  </div>
                  <div className={`text-xs ${finalBalance > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {finalBalance > 0 ? 'Amount Receivable' : 'Overpaid'}
                  </div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-sm text-orange-600 font-medium">Overdue Items</div>
                  <div className="text-xl font-bold text-orange-700">{overdueEntries.length}</div>
                  <div className="text-xs text-orange-500">items past due</div>
                </div>
              </div>
              
              {overdueEntries.length > 0 && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <span className="font-semibold text-red-800">
                      {overdueEntries.length} overdue transaction(s) requiring immediate attention
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chronological Statement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-500" />
                Chronological Account Statement
              </CardTitle>
            </CardHeader>
            <CardContent>
              {statementEntries.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Reference</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Debit (Dr.)</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Credit (Cr.)</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Balance</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Due Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {statementEntries.map((entry, index) => (
                        <tr key={`${entry.reference}-${index}`} className={`hover:bg-slate-50 ${entry.isOverdue ? 'bg-red-50' : ''}`}>
                          <td className="px-4 py-4 text-sm text-slate-700 font-medium">
                            {format(entry.date, 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">
                            {entry.reference}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700 max-w-xs">
                            {entry.description}
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <Badge 
                              className={`${
                                entry.type === 'Sale' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {entry.leatherType} - {entry.type}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 text-sm text-right font-semibold">
                            {entry.debit > 0 ? (
                              <span className="text-green-600">{formatIndian(entry.debit)}</span>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm text-right font-semibold">
                            {entry.credit > 0 ? (
                              <span className="text-blue-600">{formatIndian(entry.credit)}</span>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm text-right font-bold">
                            <span className={entry.balance > 0 ? 'text-green-600' : entry.balance < 0 ? 'text-red-600' : 'text-slate-600'}>
                              {formatIndian(Math.abs(entry.balance))}
                              {entry.balance > 0 && <span className="text-xs ml-1">Dr</span>}
                              {entry.balance < 0 && <span className="text-xs ml-1">Cr</span>}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">
                            {entry.dueDate ? format(new Date(entry.dueDate), 'dd/MM/yyyy') : 'N/A'}
                          </td>
                          <td className="px-4 py-4 text-sm">
                            {entry.isOverdue ? (
                              <Badge className="bg-red-100 text-red-800">Overdue</Badge>
                            ) : entry.type === 'Payment' ? (
                              <Badge className="bg-blue-100 text-blue-800">Payment</Badge>
                            ) : finalBalance <= 0 ? (
                              <Badge className="bg-green-100 text-green-800">Paid</Badge>
                            ) : (
                              <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-100">
                      <tr className="font-bold">
                        <td colSpan="4" className="px-4 py-3 text-right text-slate-700">
                          <strong>TOTALS:</strong>
                        </td>
                        <td className="px-4 py-3 text-right text-green-600 font-bold">
                          {formatIndian(totalDebits)}
                        </td>
                        <td className="px-4 py-3 text-right text-blue-600 font-bold">
                          {formatIndian(totalCredits)}
                        </td>
                        <td className={`px-4 py-3 text-right font-bold ${finalBalance > 0 ? 'text-green-600' : finalBalance < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                          {formatIndian(Math.abs(finalBalance))}
                          {finalBalance > 0 && <span className="text-xs ml-1">Dr</span>}
                          {finalBalance < 0 && <span className="text-xs ml-1">Cr</span>}
                        </td>
                        <td colSpan="2" className="px-4 py-3"></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                  <p className="text-slate-500">No transactions found for this buyer</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Statement Footer */}
          <div className="text-center text-xs text-slate-500 border-t pt-4">
            <p>Statement generated on {format(new Date(), 'dd MMM yyyy, HH:mm')} • AS International Business Management System</p>
            <p className="mt-1">
              <strong>Legend:</strong> Dr = Debit (Amount Receivable) | Cr = Credit (Amount Received) | 
              Debit entries increase receivable amount | Credit entries reduce receivable amount
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BuyerDetailedStatement;