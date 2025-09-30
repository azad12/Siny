import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';

const OpenExpenses = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Open Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">This feature allows logging pending expenses.</p>
          <p className="text-slate-500 text-sm mt-2">Implementation coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default OpenExpenses;