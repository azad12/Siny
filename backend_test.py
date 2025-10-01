#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Business Transaction Management System
Tests all authentication, seller, buyer, expense, and analytics APIs
"""

import requests
import json
import sys
from datetime import datetime, date
from typing import Dict, Any, Optional

# Get backend URL from frontend .env
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except Exception as e:
        print(f"❌ Error reading frontend .env: {e}")
        return None
    return None

BACKEND_URL = get_backend_url()
if not BACKEND_URL:
    print("❌ Could not get REACT_APP_BACKEND_URL from frontend/.env")
    sys.exit(1)

API_BASE = f"{BACKEND_URL}/api"
print(f"🔗 Testing Backend API at: {API_BASE}")

# Test credentials from seed data
TEST_USERS = {
    "admin": {"userId": "admin_user", "password": "admin123"},
    "seller": {"userId": "seller_1", "password": "seller123"},
    "buyer": {"userId": "buyer_1", "password": "buyer123"},
    "lender": {"userId": "lender_1", "password": "lender123"}
}

class APITester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
        self.current_user = None
        self.test_results = {
            "passed": 0,
            "failed": 0,
            "errors": []
        }

    def log_result(self, test_name: str, success: bool, details: str = ""):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if details:
            print(f"   Details: {details}")
        
        if success:
            self.test_results["passed"] += 1
        else:
            self.test_results["failed"] += 1
            self.test_results["errors"].append(f"{test_name}: {details}")

    def make_request(self, method: str, endpoint: str, data: Dict = None, params: Dict = None) -> tuple:
        """Make HTTP request and return (success, response_data, status_code)"""
        url = f"{API_BASE}{endpoint}"
        headers = {"Content-Type": "application/json"}
        
        if self.auth_token:
            headers["Authorization"] = f"Bearer {self.auth_token}"
        
        try:
            if method.upper() == "GET":
                response = self.session.get(url, headers=headers, params=params, timeout=30)
            elif method.upper() == "POST":
                response = self.session.post(url, headers=headers, json=data, timeout=30)
            elif method.upper() == "PUT":
                response = self.session.put(url, headers=headers, json=data, timeout=30)
            elif method.upper() == "DELETE":
                response = self.session.delete(url, headers=headers, timeout=30)
            else:
                return False, {"error": f"Unsupported method: {method}"}, 0
            
            try:
                response_data = response.json()
            except:
                response_data = {"raw_response": response.text}
            
            return response.status_code < 400, response_data, response.status_code
            
        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}, 0

    def test_health_check(self):
        """Test basic API health"""
        print("\n🏥 Testing Health & Basic APIs...")
        
        # Test root endpoint
        success, data, status = self.make_request("GET", "/")
        self.log_result("GET /api/ - Basic API response", 
                       success and "AS International" in str(data), 
                       f"Status: {status}, Response: {data}")
        
        # Test health endpoint
        success, data, status = self.make_request("GET", "/health")
        self.log_result("GET /api/health - Database connectivity", 
                       success and data.get("status") == "healthy", 
                       f"Status: {status}, DB Status: {data.get('database', 'unknown')}")

    def test_authentication(self):
        """Test authentication APIs"""
        print("\n🔐 Testing Authentication APIs...")
        
        # Test login with admin credentials
        login_data = TEST_USERS["admin"]
        success, data, status = self.make_request("POST", "/auth/login", login_data)
        
        if success and "access_token" in data:
            self.auth_token = data["access_token"]
            self.current_user = data.get("user", {})
            self.log_result("POST /api/auth/login - Admin login", True, 
                           f"Token received, User: {self.current_user.get('firstName', 'Unknown')}")
        else:
            self.log_result("POST /api/auth/login - Admin login", False, 
                           f"Status: {status}, Response: {data}")
            return
        
        # Test user info retrieval
        user_id = self.current_user.get("userId")
        if user_id:
            success, data, status = self.make_request("GET", f"/auth/me?user_id={user_id}")
            self.log_result("GET /api/auth/me - User info retrieval", 
                           success and data.get("userId") == user_id,
                           f"Status: {status}, User ID: {data.get('userId', 'Not found')}")
        
        # Test logout
        success, data, status = self.make_request("POST", "/auth/logout")
        self.log_result("POST /api/auth/logout - Logout functionality", 
                       success and "Logged out" in str(data),
                       f"Status: {status}, Message: {data.get('message', 'No message')}")
        
        # Test other user logins
        for role, credentials in [("seller", TEST_USERS["seller"]), 
                                 ("buyer", TEST_USERS["buyer"]), 
                                 ("lender", TEST_USERS["lender"])]:
            success, data, status = self.make_request("POST", "/auth/login", credentials)
            self.log_result(f"POST /api/auth/login - {role.title()} login", 
                           success and "access_token" in data,
                           f"Status: {status}, User: {credentials['userId']}")

    def test_seller_apis(self):
        """Test seller management APIs"""
        print("\n🏪 Testing Seller APIs...")
        
        # Re-login as admin for testing
        login_data = TEST_USERS["admin"]
        success, data, status = self.make_request("POST", "/auth/login", login_data)
        if success:
            self.auth_token = data["access_token"]
        
        # Test get all seller transactions
        success, data, status = self.make_request("GET", "/sellers/transactions")
        self.log_result("GET /api/sellers/transactions - Get all seller transactions", 
                       success and isinstance(data, list),
                       f"Status: {status}, Count: {len(data) if isinstance(data, list) else 'N/A'}")
        
        # Test get all seller payments
        success, data, status = self.make_request("GET", "/sellers/payments")
        self.log_result("GET /api/sellers/payments - Get all seller payments", 
                       success and isinstance(data, list),
                       f"Status: {status}, Count: {len(data) if isinstance(data, list) else 'N/A'}")
        
        # Test seller dashboard
        success, data, status = self.make_request("GET", "/sellers/dashboard")
        expected_fields = ["totalTransactions", "totalPayments", "remainingPayment"]
        has_fields = all(field in data for field in expected_fields) if isinstance(data, dict) else False
        self.log_result("GET /api/sellers/dashboard - Get seller summary", 
                       success and has_fields,
                       f"Status: {status}, Fields: {list(data.keys()) if isinstance(data, dict) else 'N/A'}")
        
        # Test detailed statement for specific seller
        seller_name = "Rajesh Kumar"  # From seed data
        success, data, status = self.make_request("GET", f"/sellers/statement/{seller_name}")
        has_statement = isinstance(data, dict) and "statement" in data and "summary" in data
        self.log_result(f"GET /api/sellers/statement/{seller_name} - Detailed statement", 
                       success and has_statement,
                       f"Status: {status}, Seller: {data.get('sellerName', 'N/A') if isinstance(data, dict) else 'N/A'}")

    def test_buyer_apis(self):
        """Test buyer management APIs"""
        print("\n🛒 Testing Buyer APIs...")
        
        # Test get all buyer transactions
        success, data, status = self.make_request("GET", "/buyers/transactions")
        self.log_result("GET /api/buyers/transactions - Get all buyer transactions", 
                       success and isinstance(data, list),
                       f"Status: {status}, Count: {len(data) if isinstance(data, list) else 'N/A'}")
        
        # Test get all buyer payments
        success, data, status = self.make_request("GET", "/buyers/payments")
        self.log_result("GET /api/buyers/payments - Get all buyer payments", 
                       success and isinstance(data, list),
                       f"Status: {status}, Count: {len(data) if isinstance(data, list) else 'N/A'}")
        
        # Test buyer dashboard
        success, data, status = self.make_request("GET", "/buyers/dashboard")
        expected_fields = ["totalTransactions", "totalPayments", "remainingPayment"]
        has_fields = all(field in data for field in expected_fields) if isinstance(data, dict) else False
        self.log_result("GET /api/buyers/dashboard - Get buyer summary", 
                       success and has_fields,
                       f"Status: {status}, Fields: {list(data.keys()) if isinstance(data, dict) else 'N/A'}")

    def test_expense_apis(self):
        """Test expense management APIs"""
        print("\n💰 Testing Expense APIs...")
        
        # Test get closed expenses
        success, data, status = self.make_request("GET", "/expenses/closed")
        self.log_result("GET /api/expenses/closed - Get closed expenses", 
                       success and isinstance(data, list),
                       f"Status: {status}, Count: {len(data) if isinstance(data, list) else 'N/A'}")
        
        # Test get open expenses
        success, data, status = self.make_request("GET", "/expenses/open")
        self.log_result("GET /api/expenses/open - Get open expenses", 
                       success and isinstance(data, list),
                       f"Status: {status}, Count: {len(data) if isinstance(data, list) else 'N/A'}")

    def test_analytics_apis(self):
        """Test analytics and reporting APIs"""
        print("\n📊 Testing Analytics APIs...")
        
        # Test financial overview
        success, data, status = self.make_request("GET", "/analytics/financial")
        financial_fields = ["buyerRevenue", "sellerPayments", "expenses", "remainingCash", "netOutstanding"]
        has_fields = all(field in data for field in financial_fields) if isinstance(data, dict) else False
        self.log_result("GET /api/analytics/financial - Get financial overview", 
                       success and has_fields,
                       f"Status: {status}, Cash: ₹{data.get('remainingCash', 'N/A') if isinstance(data, dict) else 'N/A'}")
        
        # Test expense analytics
        success, data, status = self.make_request("GET", "/analytics/expenses")
        has_summary = isinstance(data, dict) and "summary" in data and "byCategory" in data
        self.log_result("GET /api/analytics/expenses - Get expense analytics", 
                       success and has_summary,
                       f"Status: {status}, Categories: {len(data.get('byCategory', {})) if isinstance(data, dict) else 'N/A'}")
        
        # Test purchase analytics
        success, data, status = self.make_request("GET", "/analytics/purchases")
        has_summary = isinstance(data, dict) and "summary" in data and "bySeller" in data
        self.log_result("GET /api/analytics/purchases - Get purchase analytics", 
                       success and has_summary,
                       f"Status: {status}, Sellers: {data.get('summary', {}).get('uniqueSellers', 'N/A') if isinstance(data, dict) else 'N/A'}")

    def test_user_management_apis(self):
        """Test user management APIs for RegisterUsers component integration"""
        print("\n👥 Testing User Management APIs...")
        
        # Re-login as admin for testing
        login_data = TEST_USERS["admin"]
        success, data, status = self.make_request("POST", "/auth/login", login_data)
        if success:
            self.auth_token = data["access_token"]
        
        # Test get all users (for RegisterUsers component display)
        success, data, status = self.make_request("GET", "/users")
        self.log_result("GET /api/users - Get all registered users", 
                       success and isinstance(data, list),
                       f"Status: {status}, Count: {len(data) if isinstance(data, list) else 'N/A'}")
        
        # Store initial user count for verification
        initial_user_count = len(data) if isinstance(data, list) else 0
        
        # Test create new user (RegisterUsers component functionality)
        new_user_data = {
            "userId": f"test_seller_{int(datetime.now().timestamp()) % 10000}",
            "password": "test123",
            "firstName": "Rajesh",
            "lastName": "Sharma",
            "role": "Seller",
            "phone": "9876543210",
            "email": f"rajesh.test{int(datetime.now().timestamp()) % 10000}@example.com",
            "address": "123 Test Street, Mumbai, Maharashtra, India",
            "accountNumber": "1234567890",
            "ifscCode": "HDFC0001234"
        }
        
        success, data, status = self.make_request("POST", "/users", new_user_data)
        created_user_id = None
        if success and isinstance(data, dict):
            created_user_id = data.get("id")
            
        self.log_result("POST /api/users - Create new user (RegisterUsers)", 
                       success and created_user_id is not None,
                       f"Status: {status}, User ID: {created_user_id}, Role: {data.get('role') if isinstance(data, dict) else 'N/A'}")
        
        # Test get all users again to verify new user appears
        success, data, status = self.make_request("GET", "/users")
        new_user_count = len(data) if isinstance(data, list) else 0
        user_added = new_user_count > initial_user_count
        
        self.log_result("GET /api/users - Verify new user in list", 
                       success and user_added,
                       f"Status: {status}, New count: {new_user_count}, Added: {user_added}")
        
        # Test get specific user
        if created_user_id:
            success, data, status = self.make_request("GET", f"/users/{created_user_id}")
            self.log_result(f"GET /api/users/{created_user_id} - Get specific user", 
                           success and data.get("id") == created_user_id,
                           f"Status: {status}, User: {data.get('firstName', 'N/A')} {data.get('lastName', 'N/A')}")
        
        # Test user role filtering (for dropdown population)
        if success and isinstance(data, list):
            sellers = [user for user in data if user.get("role") == "Seller"]
            buyers = [user for user in data if user.get("role") == "Buyer"]
            self.log_result("User role filtering - Sellers/Buyers separation", 
                           len(sellers) > 0 or len(buyers) > 0,
                           f"Sellers: {len(sellers)}, Buyers: {len(buyers)}")
        
        # Test duplicate user creation (should fail)
        success, data, status = self.make_request("POST", "/users", new_user_data)
        self.log_result("POST /api/users - Duplicate user prevention", 
                       not success and status == 400,
                       f"Status: {status}, Expected failure for duplicate userId")

    def test_cross_component_integration(self):
        """Test data flow between RegisterUsers and other components"""
        print("\n🔄 Testing Cross-Component Integration...")
        
        # Get all users to check for sellers
        success, data, status = self.make_request("GET", "/users")
        if success and isinstance(data, list):
            sellers = [user for user in data if user.get("role") == "Seller"]
            seller_names = [f"{user.get('firstName', '')} {user.get('lastName', '')}" for user in sellers]
            
            self.log_result("RegisterUsers → SellerTransactions integration", 
                           len(sellers) > 0,
                           f"Sellers available for dropdown: {len(sellers)} ({', '.join(seller_names[:3])}{'...' if len(seller_names) > 3 else ''})")
            
            # Test if seller transactions exist for registered sellers
            success, trans_data, trans_status = self.make_request("GET", "/sellers/transactions")
            if success and isinstance(trans_data, list):
                transaction_sellers = set(trans.get("sellerName") for trans in trans_data)
                registered_seller_names = set(seller_names)
                
                # Check if any registered sellers have transactions
                sellers_with_transactions = transaction_sellers.intersection(registered_seller_names)
                self.log_result("Seller data consistency across components", 
                               len(sellers_with_transactions) > 0,
                               f"Sellers with transactions: {len(sellers_with_transactions)}")

    def test_data_integrity(self):
        """Test data structure and Indian currency formatting"""
        print("\n🔍 Testing Data Integrity & Currency Formatting...")
        
        # Test financial data structure
        success, data, status = self.make_request("GET", "/analytics/financial")
        if success and isinstance(data, dict):
            # Check for numeric values
            numeric_fields = ["buyerRevenue", "sellerPayments", "expenses", "remainingCash"]
            all_numeric = all(isinstance(data.get(field), (int, float)) for field in numeric_fields)
            self.log_result("Financial data - Numeric values validation", 
                           all_numeric,
                           f"All financial fields are numeric: {all_numeric}")
            
            # Check for reasonable values (Indian currency - should be in rupees)
            reasonable_values = all(abs(data.get(field, 0)) < 10000000 for field in numeric_fields)  # Less than 1 crore
            self.log_result("Financial data - Reasonable currency values", 
                           reasonable_values,
                           f"Values within reasonable range for Indian currency")
        
        # Test transaction data structure
        success, data, status = self.make_request("GET", "/sellers/transactions")
        if success and isinstance(data, list) and len(data) > 0:
            transaction = data[0]
            required_fields = ["id", "logId", "sellerName", "type", "quantity", "price", "purchaseDate"]
            has_required = all(field in transaction for field in required_fields)
            self.log_result("Transaction data - Required fields validation", 
                           has_required,
                           f"Transaction has all required fields: {has_required}")

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Comprehensive Backend API Testing...")
        print("=" * 60)
        
        try:
            self.test_health_check()
            self.test_authentication()
            self.test_user_management_apis()
            self.test_seller_apis()
            self.test_buyer_apis()
            self.test_expense_apis()
            self.test_analytics_apis()
            self.test_cross_component_integration()
            self.test_data_integrity()
            
        except Exception as e:
            print(f"❌ Critical error during testing: {e}")
            self.test_results["errors"].append(f"Critical error: {e}")
        
        # Print summary
        print("\n" + "=" * 60)
        print("📋 TEST SUMMARY")
        print("=" * 60)
        print(f"✅ Passed: {self.test_results['passed']}")
        print(f"❌ Failed: {self.test_results['failed']}")
        print(f"📊 Total: {self.test_results['passed'] + self.test_results['failed']}")
        
        if self.test_results["errors"]:
            print(f"\n🚨 FAILED TESTS:")
            for error in self.test_results["errors"]:
                print(f"   • {error}")
        
        success_rate = (self.test_results['passed'] / (self.test_results['passed'] + self.test_results['failed'])) * 100 if (self.test_results['passed'] + self.test_results['failed']) > 0 else 0
        print(f"\n🎯 Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 90:
            print("🎉 EXCELLENT! Backend APIs are working well!")
        elif success_rate >= 70:
            print("👍 GOOD! Most APIs are working, minor issues to fix.")
        else:
            print("⚠️  NEEDS ATTENTION! Multiple API issues found.")
        
        return self.test_results

if __name__ == "__main__":
    tester = APITester()
    results = tester.run_all_tests()
    
    # Exit with appropriate code
    sys.exit(0 if results["failed"] == 0 else 1)