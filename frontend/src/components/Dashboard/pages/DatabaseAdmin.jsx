import React, { useState, useEffect } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Badge } from '../../ui/badge';
import { 
  Database, Users, ShoppingCart, CreditCard, 
  Building2, Coins, Receipt, Edit, Trash2, 
  Plus, Download, RefreshCw, Search, Filter
} from 'lucide-react';
import { formatIndian, userAPI, sellerAPI, buyerAPI, expenseAPI } from '../../../services/api';

const DatabaseAdmin = () => {
  const [activeTable, setActiveTable] = useState('users');
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [overview, setOverview] = useState(null);

  // Table configurations
  const tableConfigs = {
    users: {
      title: 'Registered Users',
      icon: Users,
      color: 'blue',
      fetchData: () => userAPI.getAllUsers(),
      columns: ['id', 'userId', 'firstName', 'lastName', 'role', 'phone', 'email', 'address', 'createdOn'],
      searchFields: ['firstName', 'lastName', 'userId', 'email', 'phone', 'role']
    },
    sellerTransactions: {
      title: 'Seller Transactions',
      icon: ShoppingCart,
      color: 'green',
      fetchData: () => sellerAPI.getTransactions(),
      columns: ['logId', 'sellerName', 'type', 'quantity', 'description', 'price', 'purchaseDate', 'leatherSource'],
      searchFields: ['sellerName', 'type', 'leatherSource', 'logId']
    },
    sellerPayments: {
      title: 'Seller Payments',
      icon: CreditCard,
      color: 'emerald',
      fetchData: () => sellerAPI.getPayments(),
      columns: ['logId', 'sellerName', 'paymentMade', 'date', 'leatherType', 'loggedBy'],
      searchFields: ['sellerName', 'leatherType', 'loggedBy']
    },
    buyerTransactions: {
      title: 'Buyer Transactions',
      icon: Building2,
      color: 'purple',
      fetchData: () => buyerAPI.getTransactions(),
      columns: ['logId', 'buyerName', 'type', 'quantity', 'price', 'saleDate', 'paymentDueDate'],
      searchFields: ['buyerName', 'type', 'logId']
    },
    expenses: {
      title: 'Expenses',
      icon: Receipt,
      color: 'orange',
      fetchData: () => expenseAPI.getAllExpenses(),
      columns: ['logId', 'category', 'amount', 'date', 'commentary', 'status', 'loggedBy'],
      searchFields: ['category', 'commentary', 'loggedBy', 'status']
    }
  };

  // Load overview data
  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/admin/database-overview`);
        const overviewData = await response.json();
        setOverview(overviewData);
      } catch (error) {
        console.error('Error fetching overview:', error);
      }
    };
    fetchOverview();
  }, []);

  // Load data when active table changes
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const config = tableConfigs[activeTable];
        if (config) {
          const result = await config.fetchData();
          setData(result);
          setFilteredData(result);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [activeTable]);

  // Handle search
  useEffect(() => {
    if (!searchTerm) {
      setFilteredData(data);
    } else {
      const config = tableConfigs[activeTable];
      const filtered = data.filter(record => 
        config.searchFields.some(field => 
          record[field]?.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      setFilteredData(filtered);
    }
  }, [searchTerm, data, activeTable]);

  const handleEdit = (record) => {
    setSelectedRecord(record);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (record) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        // Implement delete logic based on table type
        console.log('Delete record:', record);
        // Refresh data after deletion
        const config = tableConfigs[activeTable];
        const result = await config.fetchData();
        setData(result);
        setFilteredData(result);
      } catch (error) {
        console.error('Error deleting record:', error);
      }
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(filteredData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeTable}_export.json`;
    link.click();
  };

  const refreshData = async () => {
    const config = tableConfigs[activeTable];
    if (config) {
      setIsLoading(true);
      try {
        const result = await config.fetchData();
        setData(result);
        setFilteredData(result);
      } catch (error) {
        console.error('Error refreshing data:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const renderValue = (value, column) => {
    if (!value) return '-';
    
    if (column === 'price' || column === 'amount' || column === 'paymentMade') {
      return formatIndian(value);
    }
    
    if (column === 'role' || column === 'status' || column === 'type') {
      const colors = {
        Admin: 'bg-red-100 text-red-800',
        Seller: 'bg-green-100 text-green-800',
        Buyer: 'bg-blue-100 text-blue-800',
        Lender: 'bg-purple-100 text-purple-800',
        Open: 'bg-yellow-100 text-yellow-800',
        Closed: 'bg-green-100 text-green-800',
        Raw: 'bg-amber-100 text-amber-800',
        Blue: 'bg-blue-100 text-blue-800',
        Finish: 'bg-emerald-100 text-emerald-800'
      };
      return <Badge className={colors[value] || 'bg-gray-100 text-gray-800'}>{value}</Badge>;
    }
    
    if (column.includes('Date') || column.includes('On')) {
      return new Date(value).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    
    if (typeof value === 'string' && value.length > 50) {
      return (
        <span title={value} className="truncate block max-w-xs">
          {value.substring(0, 50)}...
        </span>
      );
    }
    
    return value;
  };

  return (
    <div className="space-y-6">
      {/* Database Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Database className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-slate-600">Database</p>
                <p className="text-lg font-bold">MongoDB</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-slate-600">Total Users</p>
                <p className="text-lg font-bold">{overview?.collections?.users?.count || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-slate-600">Transactions</p>
                <p className="text-lg font-bold">
                  {(overview?.collections?.seller_transactions?.count || 0) + 
                   (overview?.collections?.buyer_transactions?.count || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Database className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-sm text-slate-600">Total Records</p>
                <p className="text-lg font-bold">{overview?.total_records || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Management Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-6 h-6" />
            Database Administration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTable} onValueChange={setActiveTable}>
            <TabsList className="grid w-full grid-cols-5">
              {Object.entries(tableConfigs).map(([key, config]) => {
                const IconComponent = config.icon;
                return (
                  <TabsTrigger key={key} value={key} className="flex items-center gap-2">
                    <IconComponent className="w-4 h-4" />
                    <span className="hidden sm:inline">{config.title.split(' ')[0]}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {Object.entries(tableConfigs).map(([key, config]) => (
              <TabsContent key={key} value={key} className="space-y-4">
                {/* Table Controls */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input
                        placeholder={`Search ${config.title.toLowerCase()}...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Button variant="outline" size="sm" onClick={refreshData} disabled={isLoading}>
                      <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={exportData}>
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                    <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add New
                    </Button>
                  </div>
                </div>

                {/* Data Table */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto max-h-96">
                    <table className="w-full">
                      <thead className="bg-slate-50 sticky top-0">
                        <tr>
                          {config.columns.map(column => (
                            <th key={column} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                              {column.replace(/([A-Z])/g, ' $1').trim()}
                            </th>
                          ))}
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-200">
                        {isLoading ? (
                          <tr>
                            <td colSpan={config.columns.length + 1} className="px-4 py-8 text-center text-slate-500">
                              <div className="flex items-center justify-center">
                                <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                                Loading data...
                              </div>
                            </td>
                          </tr>
                        ) : filteredData.length === 0 ? (
                          <tr>
                            <td colSpan={config.columns.length + 1} className="px-4 py-8 text-center text-slate-500">
                              No data found
                            </td>
                          </tr>
                        ) : (
                          filteredData.map((record, index) => (
                            <tr key={record.id || index} className="hover:bg-slate-50">
                              {config.columns.map(column => (
                                <td key={column} className="px-4 py-4 text-sm text-slate-900">
                                  {renderValue(record[column], column)}
                                </td>
                              ))}
                              <td className="px-4 py-4 text-sm text-slate-900">
                                <div className="flex gap-2">
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={() => handleEdit(record)}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={() => handleDelete(record)}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Results Summary */}
                <div className="flex justify-between items-center text-sm text-slate-600">
                  <span>
                    Showing {filteredData.length} of {data.length} records
                    {searchTerm && ` (filtered by "${searchTerm}")`}
                  </span>
                  <span>
                    Last updated: {new Date().toLocaleTimeString()}
                  </span>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Record</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(selectedRecord).map(([key, value]) => (
                  <div key={key}>
                    <Label>{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
                    <Input 
                      value={value || ''} 
                      onChange={(e) => {
                        setSelectedRecord(prev => ({
                          ...prev,
                          [key]: e.target.value
                        }));
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  // Implement save logic
                  console.log('Saving:', selectedRecord);
                  setIsEditModalOpen(false);
                }}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DatabaseAdmin;