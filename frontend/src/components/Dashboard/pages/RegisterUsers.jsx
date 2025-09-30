import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Calendar } from '../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Textarea } from '../../ui/textarea';
import { CalendarIcon, Info } from 'lucide-react';
import { mockUsers, formatIndian, generateLogId } from '../../../mockData';
import { format } from 'date-fns';
import EditUserModal from '../modals/EditUserModal';

// Indian states and districts data
const indianStates = {
  'Andhra Pradesh': ['Anantapur', 'Chittoor', 'East Godavari', 'Guntur', 'Krishna'],
  'Assam': ['Baksa', 'Barpeta', 'Biswanath', 'Bongaigaon', 'Cachar'],
  'Bihar': ['Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran', 'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura', 'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur', 'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali', 'West Champaran'],
  'Gujarat': ['Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha'],
  'Karnataka': ['Bagalkot', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban'],
  'Kerala': ['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod'],
  'Maharashtra': ['Ahmednagar', 'Akola', 'Amravati', 'Aurangabad', 'Beed'],
  'Tamil Nadu': ['Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore'],
  'West Bengal': ['Alipurduar', 'Bankura', 'Birbhum', 'Cooch Behar', 'Dakshin Dinajpur', 'Darjeeling', 'Hooghly', 'Howrah', 'Jalpaiguri', 'Jhargram', 'Kalimpong', 'Kolkata', 'Malda', 'Murshidabad', 'Nadia', 'North 24 Parganas', 'Paschim Bardhaman', 'Paschim Medinipur', 'Purba Bardhaman', 'Purba Medinipur', 'Purulia', 'South 24 Parganas', 'Uttar Dinajpur']
};

const getConstituencies = (district) => {
  // Mock constituencies for demonstration
  const constituencies = [
    `${district} North`, `${district} South`, `${district} East`, `${district} West`, `${district} Central`
  ];
  return constituencies;
};

const RegisterUsers = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    role: 'Buyer',
    phone: '',
    email: '',
    dateOfBirth: null,
    state: '',
    district: '',
    constituency: '',
    pinCode: '',
    streetAddress: '',
    accountNumber: '',
    ifscCode: ''
  });
  const [status, setStatus] = useState('');
  const [users, setUsers] = useState(mockUsers);
  const [editingUser, setEditingUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Reset dependent fields when parent changes
      if (field === 'state') {
        newData.district = '';
        newData.constituency = '';
      } else if (field === 'district') {
        newData.constituency = '';
      }
      
      return newData;
    });
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^[6-9][0-9]{9}$/;
    return phoneRegex.test(phone);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.firstName && !formData.lastName) {
      setStatus('❌ At least one of First Name or Last Name must be provided');
      return;
    }
    
    if (!formData.phone) {
      setStatus('❌ Phone number is mandatory');
      return;
    }
    
    if (!validatePhone(formData.phone)) {
      setStatus('❌ Phone number must be a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9');
      return;
    }
    
    if (formData.dateOfBirth && formData.dateOfBirth > new Date()) {
      setStatus('❌ Date of Birth cannot be in the future');
      return;
    }

    // Generate new user ID and credentials
    const rolePrefix = formData.role === 'Admin' ? 'A' : 
                      formData.role === 'Co-Admin' ? 'CA' : 
                      formData.role === 'Seller' ? 'S' : 
                      formData.role === 'Buyer' ? 'B' : 
                      formData.role === 'Lender' ? 'L' : 
                      formData.role === 'Borrower' ? 'BR' : 
                      formData.role === 'Tanner' ? 'TN' : 'I';
    
    const newUserId = `${rolePrefix}${Date.now()}`;
    const loginUserId = `${formData.firstName.toLowerCase().substring(0,3)}_${formData.lastName.toLowerCase().substring(0,3)}${Math.floor(Math.random() * 100)}`;
    const password = Math.random().toString(36).substring(2, 10);

    // Create new user
    const newUser = {
      id: newUserId,
      userId: loginUserId,
      password: password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: formData.role,
      phone: formData.phone,
      email: formData.email,
      address: [formData.streetAddress, formData.pinCode, formData.constituency, formData.district, formData.state].filter(Boolean).join(', '),
      dateOfBirth: formData.dateOfBirth ? format(formData.dateOfBirth, 'yyyy-MM-dd') : '',
      accountNumber: formData.accountNumber,
      ifscCode: formData.ifscCode,
      createdOn: new Date().toISOString()
    };

    setUsers([newUser, ...users]);
    setStatus(`✅ ${formData.role} registered successfully! Login ID: ${loginUserId}, Password: ${password}`);
    
    // Reset form
    setFormData({
      firstName: '',
      lastName: '',
      role: 'Buyer',
      phone: '',
      email: '',
      dateOfBirth: null,
      state: '',
      district: '',
      constituency: '',
      pinCode: '',
      streetAddress: '',
      accountNumber: '',
      ifscCode: ''
    });
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (updatedUser) => {
    setUsers(prev => prev.map(u => 
      u.id === updatedUser.id ? updatedUser : u
    ));
    setStatus('✅ User updated successfully');
    setEditingUser(null);
  };

  const availableDistricts = formData.state ? indianStates[formData.state] || [] : [];
  const availableConstituencies = formData.district ? getConstituencies(formData.district) : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Register New User</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Details */}
              <div className="space-y-4">
                <h4 className="font-semibold text-lg">Personal Details</h4>
                
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Enter first name"
                  />
                </div>

                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Enter last name"
                  />
                </div>

                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Buyer">Buyer</SelectItem>
                      <SelectItem value="Seller">Seller</SelectItem>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Co-Admin">Co-Admin</SelectItem>
                      <SelectItem value="Lender">Lender</SelectItem>
                      <SelectItem value="Borrower">Borrower</SelectItem>
                      <SelectItem value="Tanner">Tanner</SelectItem>
                      <SelectItem value="Investor">Investor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Required (10-digit Indian mobile)"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <Label>Date of Birth</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.dateOfBirth ? format(formData.dateOfBirth, 'dd/MM/yyyy') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.dateOfBirth}
                        onSelect={(date) => handleInputChange('dateOfBirth', date)}
                        disabled={(date) => date > new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Address Details */}
              <div className="space-y-4">
                <h4 className="font-semibold text-lg">Address Details</h4>
                
                <div>
                  <Label htmlFor="state">State</Label>
                  <Select value={formData.state} onValueChange={(value) => handleInputChange('state', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(indianStates).map(state => (
                        <SelectItem key={state} value={state}>{state}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="district">District</Label>
                  <Select 
                    value={formData.district} 
                    onValueChange={(value) => handleInputChange('district', value)}
                    disabled={!formData.state}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={formData.state ? "Select district" : "Select state first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableDistricts.map(district => (
                        <SelectItem key={district} value={district}>{district}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="constituency">Constituency</Label>
                  <Select 
                    value={formData.constituency} 
                    onValueChange={(value) => handleInputChange('constituency', value)}
                    disabled={!formData.district}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={formData.district ? "Select constituency" : "Select district first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableConstituencies.map(constituency => (
                        <SelectItem key={constituency} value={constituency}>{constituency}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="pinCode">Pin Code</Label>
                  <Input
                    id="pinCode"
                    value={formData.pinCode}
                    onChange={(e) => handleInputChange('pinCode', e.target.value)}
                    placeholder="Enter pin code"
                  />
                </div>

                <div>
                  <Label htmlFor="streetAddress">Street Address</Label>
                  <Textarea
                    id="streetAddress"
                    value={formData.streetAddress}
                    onChange={(e) => handleInputChange('streetAddress', e.target.value)}
                    placeholder="Enter street address"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Bank Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-lg">Bank Details</h4>
                
                <div>
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    value={formData.accountNumber}
                    onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                    placeholder="Enter account number"
                  />
                </div>

                <div>
                  <Label htmlFor="ifscCode">IFSC Code</Label>
                  <Input
                    id="ifscCode"
                    value={formData.ifscCode}
                    onChange={(e) => handleInputChange('ifscCode', e.target.value)}
                    placeholder="Enter IFSC code"
                  />
                </div>
              </div>

              <div className="space-y-4 flex flex-col justify-end">
                <Button type="submit" size="lg" className="w-full">
                  Register User
                </Button>
              </div>
            </div>

            {status && (
              <div className={`p-4 rounded-md ${
                status.includes('✅') 
                  ? 'bg-green-50 border border-green-200 text-green-700' 
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}>
                {status}
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Pro Tip */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-md">
        <div className="flex items-center">
          <Info className="w-5 h-5 text-blue-600 mr-3" />
          <span className="text-blue-800 font-medium">
            Pro Tip: Double-click on any row to edit user details
          </span>
        </div>
      </div>

      {/* Registered Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Registered Users</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">User ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Phone</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Address</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-50 cursor-pointer"
                    onDoubleClick={() => handleEditUser(user)}
                  >
                    <td className="px-4 py-4 text-sm text-slate-900">{user.id}</td>
                    <td className="px-4 py-4 text-sm text-slate-900">{user.userId}</td>
                    <td className="px-4 py-4 text-sm text-slate-900">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        user.role === 'Admin' ? 'bg-red-100 text-red-800' :
                        user.role === 'Seller' ? 'bg-green-100 text-green-800' :
                        user.role === 'Buyer' ? 'bg-blue-100 text-blue-800' :
                        user.role === 'Lender' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{user.phone}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{user.email}</td>
                    <td className="px-4 py-4 text-sm text-slate-600 max-w-xs truncate">
                      {user.address}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <EditUserModal
        user={editingUser}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingUser(null);
        }}
        onSave={handleSaveEdit}
      />
    </div>
  );
};

export default RegisterUsers;