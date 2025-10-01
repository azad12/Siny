import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Badge } from '../../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { CreditCard, DollarSign, FileText, Calendar, AlertTriangle } from 'lucide-react';
import { formatIndian } from '../../../services/api';
import { format, differenceInDays, parseISO } from 'date-fns';

const LenderDetailedStatement = ({ lender, isOpen, onClose, transactions = [], payments = [] }) => {
  if (!lender) return null;

  // Get all transactions for this lender
  const lenderTransactions = transactions.filter(t => 
    t.lenderId === lender.id || t.lenderName === lender.name
  );

  // Get all payments for this lender
  const lenderPayments = payments.filter(p => 
    p.lenderId === lender.id || p.lenderName === lender.name
  );

  // Create chronological statement entries
  const statementEntries = [];

  // Add transactions as credits (they lent us money)
  lenderTransactions.forEach(transaction => {
    statementEntries.push({
      date: new Date(transaction.date),
      dateStr: transaction.date,
      type: 'Loan Received',
      description: `Loan Amount - ${transaction.comment || 'No comment'}`,
      reference: transaction.logId,
      debit: 0,
      credit: transaction.amountLent,
      comment: transaction.comment
    });
  });

  // Add payments as debits (we paid them back)
  lenderPayments.forEach(payment => {
    statementEntries.push({
      date: new Date(payment.date),
      dateStr: payment.date,
      type: 'Payment Made',
      description: 'Payment Made to Lender',
      reference: payment.logId,
      debit: payment.paymentMade,
      credit: 0
    });
  });

  // Sort chronologically
  statementEntries.sort((a, b) => a.date - b.date);

  // Calculate running balance
  let runningBalance = 0;
  statementEntries.forEach(entry => {
    runningBalance += entry.credit - entry.debit;
    entry.balance = runningBalance;
  });

  // Calculate summary
  const totalLent = lenderTransactions.reduce((sum, t) => sum + t.amountLent, 0);
  const totalPaid = lenderPayments.reduce((sum, p) => sum + p.paymentMade, 0);
  const remainingBalance = totalLent - totalPaid;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">
            Lender Statement - {lender.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Account Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-sm font-medium text-blue-700">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Total Amount Lent
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-2xl font-bold text-blue-600">
                  {formatIndian(totalLent)}
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-sm font-medium text-green-700">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Total Payments Made
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-2xl font-bold text-green-600">
                  {formatIndian(totalPaid)}
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-sm font-medium text-red-700">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Remaining Balance
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className={`text-2xl font-bold ${remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatIndian(remainingBalance)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Statement Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2 text-slate-600" />
                Chronological Statement
              </CardTitle>
            </CardHeader>
            <CardContent>
              {statementEntries.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                  <p>No transactions found for this lender.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Reference</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Credit</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Debit</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {statementEntries.map((entry, index) => (
                        <tr key={index} className="hover:bg-slate-50">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            {format(entry.date, 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <Badge variant={entry.type === 'Loan Received' ? 'default' : 'secondary'}>
                              {entry.type}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600 max-w-xs">
                            <div className="truncate" title={entry.description}>
                              {entry.description}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-500">
                            {entry.reference}
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-medium text-green-600">
                            {entry.credit > 0 ? formatIndian(entry.credit) : '-'}
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-medium text-red-600">
                            {entry.debit > 0 ? formatIndian(entry.debit) : '-'}
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-bold">
                            <span className={entry.balance > 0 ? 'text-red-600' : 'text-green-600'}>
                              {formatIndian(entry.balance)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LenderDetailedStatement;