import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';

const ClosedExpenses = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Closed Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">This feature allows logging finalized expenses.</p>
          <p className="text-slate-500 text-sm mt-2">Implementation coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClosedExpenses;