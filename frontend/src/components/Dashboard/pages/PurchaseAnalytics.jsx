import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';

const PurchaseAnalytics = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Seller Purchase Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">This feature provides analytics and insights on seller purchases.</p>
          <p className="text-slate-500 text-sm mt-2">Implementation coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PurchaseAnalytics;