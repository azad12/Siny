import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Badge } from '../../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Building2, CreditCard, FileText, Calendar, AlertCircle } from 'lucide-react';
import { formatIndian, sellerAPI } from '../../../services/api';
import { format, parseISO } from 'date-fns';

const SellerDetailedStatement = ({ seller, isOpen, onClose }) => {
  const [statementData, setStatementData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch detailed statement data from API
  useEffect(() => {
    const fetchStatementData = async () => {
      if (!seller || !isOpen) return;

      try {
        setIsLoading(true);
        setError(null);
        
        const data = await sellerAPI.getDetailedStatement(seller.name);
        setStatementData(data);
        
      } catch (error) {
        console.error('Error fetching seller statement:', error);
        setError('Failed to load statement data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatementData();
  }, [seller, isOpen]);

  if (!seller) return null;

  // Create chronological statement entries
  const statementEntries = [];

  // Add transactions as debits (we owe them money)
  sellerTransactions.forEach(transaction => {
    statementEntries.push({
      date: new Date(transaction.purchaseDate),
      dateStr: transaction.purchaseDate,
      type: 'Transaction',
      description: `Purchase - ${transaction.type} Leather (Qty: ${transaction.quantity}) - ${transaction.description}`,
      reference: transaction.logId,
      debit: transaction.price,
      credit: 0,
      source: transaction.leatherSource,
      leatherType: transaction.type
    });
  });

  // Add payments as credits (reduces what we owe)
  sellerPayments.forEach(payment => {
    statementEntries.push({
      date: new Date(payment.date),
      dateStr: payment.date,
      type: 'Payment',
      description: `Payment Made - ${payment.leatherType} Leather${payment.assocMonth ? ` (${format(new Date(payment.assocMonth), 'MMM yyyy')})` : ''}`,
      reference: payment.logId,
      debit: 0,
      credit: payment.paymentMade,
      leatherType: payment.leatherType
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-500" />
            Account Statement - {seller.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Account Summary Header */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                Account Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-sm text-blue-600 font-medium">Total Purchases</div>
                  <div className="text-xl font-bold text-blue-700">{formatIndian(totalDebits)}</div>
                  <div className="text-xs text-blue-500">{sellerTransactions.length} transactions</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-sm text-green-600 font-medium">Total Payments</div>
                  <div className="text-xl font-bold text-green-700">{formatIndian(totalCredits)}</div>
                  <div className="text-xs text-green-500">{sellerPayments.length} payments</div>
                </div>
                <div className={`text-center p-3 rounded-lg ${finalBalance > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                  <div className={`text-sm font-medium ${finalBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    Outstanding Balance
                  </div>
                  <div className={`text-xl font-bold ${finalBalance > 0 ? 'text-red-700' : 'text-green-700'}`}>
                    {formatIndian(Math.abs(finalBalance))}
                  </div>
                  <div className={`text-xs ${finalBalance > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {finalBalance > 0 ? 'Amount Payable' : 'Overpaid'}
                  </div>
                </div>
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <div className="text-sm text-slate-600 font-medium">Statement Period</div>
                  <div className="text-lg font-bold text-slate-700">All Time</div>
                  <div className="text-xs text-slate-500">{statementEntries.length} entries</div>
                </div>
              </div>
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
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {statementEntries.map((entry, index) => (
                        <tr key={`${entry.reference}-${index}`} className="hover:bg-slate-50">
                          <td className="px-4 py-4 text-sm text-slate-700 font-medium">
                            {format(entry.date, 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">
                            {entry.reference}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700 max-w-xs">
                            {entry.description}
                            {entry.source && (
                              <div className="text-xs text-slate-500 mt-1">Source: {entry.source}</div>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <Badge 
                              className={`${
                                entry.type === 'Transaction' 
                                  ? 'bg-blue-100 text-blue-800' 
                                  : 'bg-green-100 text-green-800'
                              }`}
                            >
                              {entry.leatherType} - {entry.type}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 text-sm text-right font-semibold">
                            {entry.debit > 0 ? (
                              <span className="text-red-600">{formatIndian(entry.debit)}</span>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm text-right font-semibold">
                            {entry.credit > 0 ? (
                              <span className="text-green-600">{formatIndian(entry.credit)}</span>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm text-right font-bold">
                            <span className={entry.balance > 0 ? 'text-red-600' : entry.balance < 0 ? 'text-green-600' : 'text-slate-600'}>
                              {formatIndian(Math.abs(entry.balance))}
                              {entry.balance > 0 && <span className="text-xs ml-1">Dr</span>}
                              {entry.balance < 0 && <span className="text-xs ml-1">Cr</span>}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-100">
                      <tr className="font-bold">
                        <td colSpan="4" className="px-4 py-3 text-right text-slate-700">
                          <strong>TOTALS:</strong>
                        </td>
                        <td className="px-4 py-3 text-right text-red-600 font-bold">
                          {formatIndian(totalDebits)}
                        </td>
                        <td className="px-4 py-3 text-right text-green-600 font-bold">
                          {formatIndian(totalCredits)}
                        </td>
                        <td className={`px-4 py-3 text-right font-bold ${finalBalance > 0 ? 'text-red-600' : finalBalance < 0 ? 'text-green-600' : 'text-slate-600'}`}>
                          {formatIndian(Math.abs(finalBalance))}
                          {finalBalance > 0 && <span className="text-xs ml-1">Dr</span>}
                          {finalBalance < 0 && <span className="text-xs ml-1">Cr</span>}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                  <p className="text-slate-500">No transactions found for this seller</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Statement Footer */}
          <div className="text-center text-xs text-slate-500 border-t pt-4">
            <p>Statement generated on {format(new Date(), 'dd MMM yyyy, HH:mm')} • AS International Business Management System</p>
            <p className="mt-1">
              <strong>Legend:</strong> Dr = Debit (Amount Payable) | Cr = Credit (Amount Paid) | 
              Debit entries increase payable amount | Credit entries reduce payable amount
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SellerDetailedStatement;