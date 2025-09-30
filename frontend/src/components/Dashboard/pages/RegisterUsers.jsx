import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';

const RegisterUsers = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Register New User</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600">This feature allows registering new users in the system.</p>
          <p className="text-slate-500 text-sm mt-2">Implementation coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterUsers;