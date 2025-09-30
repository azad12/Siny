import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';

const ExpensesAnalytics = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Expenses Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">This feature provides analytics and insights on expenses.</p>
          <p className="text-slate-500 text-sm mt-2">Implementation coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExpensesAnalytics;