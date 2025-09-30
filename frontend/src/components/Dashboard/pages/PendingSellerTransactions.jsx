import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Info } from 'lucide-react';

const PendingSellerTransactions = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log Pending Seller Purchase</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">This feature allows logging pending seller purchases without final pricing.</p>
          <p className="text-slate-500 text-sm mt-2">Implementation coming soon...</p>
        </CardContent>
      </Card>

      {/* Pro Tip */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-md">
        <div className="flex items-center">
          <Info className="w-5 h-5 text-blue-600 mr-3" />
          <span className="text-blue-800 font-medium">
            Pro Tip: Double-click on any row to edit the log or finalize the price
          </span>
        </div>
      </div>
    </div>
  );
};

export default PendingSellerTransactions;