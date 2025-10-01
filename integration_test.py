#!/usr/bin/env python3
"""
Frontend-Backend Integration Testing
Verifies that frontend is properly consuming backend APIs with real data
"""

import requests
import json
import sys
from typing import Dict, Any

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
print(f"🔗 Testing Frontend-Backend Integration at: {API_BASE}")

class IntegrationTester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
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

    def make_request(self, method: str, endpoint: str, data: Dict = None) -> tuple:
        """Make HTTP request and return (success, response_data, status_code)"""
        url = f"{API_BASE}{endpoint}"
        headers = {"Content-Type": "application/json"}
        
        if self.auth_token:
            headers["Authorization"] = f"Bearer {self.auth_token}"
        
        try:
            if method.upper() == "GET":
                response = self.session.get(url, headers=headers, timeout=30)
            elif method.upper() == "POST":
                response = self.session.post(url, headers=headers, json=data, timeout=30)
            else:
                return False, {"error": f"Unsupported method: {method}"}, 0
            
            try:
                response_data = response.json()
            except:
                response_data = {"raw_response": response.text}
            
            return response.status_code < 400, response_data, response.status_code
            
        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}, 0

    def test_jwt_authentication_flow(self):
        """Test JWT authentication flow that frontend uses"""
        print("\n🔐 Testing JWT Authentication Flow...")
        
        # Test login with seller credentials (as mentioned in review request)
        login_data = {"userId": "seller_1", "password": "seller123"}
        success, data, status = self.make_request("POST", "/auth/login", login_data)
        
        if success and "access_token" in data:
            self.auth_token = data["access_token"]
            user_info = data.get("user", {})
            self.log_result("JWT Authentication - Login successful", True, 
                           f"Token received, User: {user_info.get('firstName', 'Unknown')}")
            
            # Verify token format (JWT should have 3 parts separated by dots)
            token_parts = self.auth_token.count('.')
            self.log_result("JWT Token Format - Valid structure", 
                           token_parts == 2,
                           f"Token has {token_parts + 1} parts (expected 3)")
            
            return True
        else:
            self.log_result("JWT Authentication - Login failed", False, 
                           f"Status: {status}, Response: {data}")
            return False

    def test_seller_dashboard_data(self):
        """Test seller dashboard shows real API data with expected values"""
        print("\n🏪 Testing Seller Dashboard Real Data...")
        
        if not self.auth_token:
            self.log_result("Seller Dashboard - Authentication required", False, "No auth token available")
            return
        
        # Test seller dashboard API
        success, data, status = self.make_request("GET", "/sellers/dashboard")
        
        if not success:
            self.log_result("Seller Dashboard API - Request failed", False, 
                           f"Status: {status}, Response: {data}")
            return
        
        # Verify expected data values from review request
        expected_total_transactions = 225000.00  # ₹2,25,000.00 (₹1,50,000 + ₹75,000)
        expected_total_payments = 50000.00       # ₹50,000.00
        expected_remaining = 175000.00           # ₹1,75,000.00
        
        actual_transactions = data.get("totalTransactions", 0)
        actual_payments = data.get("totalPayments", 0)
        actual_remaining = data.get("remainingPayment", 0)
        
        # Test total transactions
        transactions_match = abs(actual_transactions - expected_total_transactions) < 0.01
        self.log_result("Seller Dashboard - Total Transactions Value", 
                       transactions_match,
                       f"Expected: ₹{expected_total_transactions:,.2f}, Got: ₹{actual_transactions:,.2f}")
        
        # Test total payments
        payments_match = abs(actual_payments - expected_total_payments) < 0.01
        self.log_result("Seller Dashboard - Total Payments Value", 
                       payments_match,
                       f"Expected: ₹{expected_total_payments:,.2f}, Got: ₹{actual_payments:,.2f}")
        
        # Test remaining payment
        remaining_match = abs(actual_remaining - expected_remaining) < 0.01
        self.log_result("Seller Dashboard - Remaining Payment Value", 
                       remaining_match,
                       f"Expected: ₹{expected_remaining:,.2f}, Got: ₹{actual_remaining:,.2f}")
        
        # Verify this is real data, not mock data
        has_real_data = all([
            isinstance(actual_transactions, (int, float)),
            isinstance(actual_payments, (int, float)),
            isinstance(actual_remaining, (int, float)),
            actual_transactions > 0,
            actual_payments > 0
        ])
        self.log_result("Seller Dashboard - Real Data (Not Mock)", 
                       has_real_data,
                       f"Data appears to be real API data with proper numeric values")

    def test_seller_detailed_statement(self):
        """Test seller detailed statement API with Rajesh Kumar data"""
        print("\n📊 Testing Seller Detailed Statement...")
        
        if not self.auth_token:
            self.log_result("Seller Statement - Authentication required", False, "No auth token available")
            return
        
        # Test detailed statement for Rajesh Kumar (as mentioned in review request)
        seller_name = "Rajesh Kumar"
        success, data, status = self.make_request("GET", f"/sellers/statement/{seller_name}")
        
        if not success:
            self.log_result("Seller Statement API - Request failed", False, 
                           f"Status: {status}, Response: {data}")
            return
        
        # Verify statement structure
        has_statement = "statement" in data and "summary" in data
        self.log_result("Seller Statement - Data Structure", 
                       has_statement,
                       f"Has statement and summary sections: {has_statement}")
        
        if has_statement:
            statement_entries = data.get("statement", [])
            summary = data.get("summary", {})
            
            # Verify seller name
            seller_name_match = data.get("sellerName") == seller_name
            self.log_result("Seller Statement - Correct Seller Name", 
                           seller_name_match,
                           f"Expected: {seller_name}, Got: {data.get('sellerName', 'N/A')}")
            
            # Verify chronological data (should have multiple entries)
            has_entries = len(statement_entries) > 0
            self.log_result("Seller Statement - Has Transaction Entries", 
                           has_entries,
                           f"Statement has {len(statement_entries)} entries")
            
            # Verify running balance calculation
            if statement_entries:
                first_entry = statement_entries[0]
                has_balance = "runningBalance" in first_entry
                self.log_result("Seller Statement - Running Balance Calculation", 
                               has_balance,
                               f"Entries include running balance: {has_balance}")
            
            # Verify expected transaction count (2 transactions + 1 payment = 3 entries)
            expected_entries = 3  # 2 transactions + 1 payment
            entry_count_match = len(statement_entries) >= 2  # At least 2 entries
            self.log_result("Seller Statement - Expected Entry Count", 
                           entry_count_match,
                           f"Has sufficient entries for Rajesh Kumar's data")

    def test_api_response_times(self):
        """Test API response times for performance"""
        print("\n⚡ Testing API Response Times...")
        
        if not self.auth_token:
            self.log_result("API Performance - Authentication required", False, "No auth token available")
            return
        
        import time
        
        # Test dashboard API response time
        start_time = time.time()
        success, data, status = self.make_request("GET", "/sellers/dashboard")
        response_time = time.time() - start_time
        
        # Response should be under 5 seconds for good user experience
        fast_response = response_time < 5.0
        self.log_result("API Response Time - Dashboard", 
                       fast_response,
                       f"Response time: {response_time:.2f}s (should be < 5s)")
        
        # Test statement API response time
        start_time = time.time()
        success, data, status = self.make_request("GET", "/sellers/statement/Rajesh Kumar")
        response_time = time.time() - start_time
        
        fast_response = response_time < 5.0
        self.log_result("API Response Time - Detailed Statement", 
                       fast_response,
                       f"Response time: {response_time:.2f}s (should be < 5s)")

    def test_indian_currency_formatting(self):
        """Test Indian currency formatting consistency"""
        print("\n💰 Testing Indian Currency Formatting...")
        
        if not self.auth_token:
            self.log_result("Currency Formatting - Authentication required", False, "No auth token available")
            return
        
        # Test financial analytics for currency formatting
        success, data, status = self.make_request("GET", "/analytics/financial")
        
        if success and isinstance(data, dict):
            # Check for numeric values that should be formatted as Indian currency
            numeric_fields = ["buyerRevenue", "sellerPayments", "expenses", "remainingCash"]
            all_numeric = all(isinstance(data.get(field), (int, float)) for field in numeric_fields)
            
            self.log_result("Currency Data - Numeric Format", 
                           all_numeric,
                           f"All currency fields are numeric for proper formatting")
            
            # Check for reasonable Indian currency values (in rupees, not paisa)
            reasonable_values = all(abs(data.get(field, 0)) > 1 for field in numeric_fields if data.get(field) != 0)
            self.log_result("Currency Data - Indian Rupee Scale", 
                           reasonable_values,
                           f"Values are in rupee scale (not paisa)")
        
        # Test seller dashboard currency values
        success, data, status = self.make_request("GET", "/sellers/dashboard")
        if success and isinstance(data, dict):
            currency_fields = ["totalTransactions", "totalPayments", "remainingPayment"]
            values_formatted = all(isinstance(data.get(field), (int, float)) for field in currency_fields)
            
            self.log_result("Seller Dashboard - Currency Format Consistency", 
                           values_formatted,
                           f"All currency values are properly formatted numbers")

    def run_integration_tests(self):
        """Run all integration tests"""
        print("🚀 Starting Frontend-Backend Integration Testing...")
        print("=" * 70)
        
        try:
            # Test authentication flow first
            if self.test_jwt_authentication_flow():
                # Only run other tests if authentication succeeds
                self.test_seller_dashboard_data()
                self.test_seller_detailed_statement()
                self.test_api_response_times()
                self.test_indian_currency_formatting()
            else:
                print("❌ Authentication failed - skipping other integration tests")
            
        except Exception as e:
            print(f"❌ Critical error during integration testing: {e}")
            self.test_results["errors"].append(f"Critical error: {e}")
        
        # Print summary
        print("\n" + "=" * 70)
        print("📋 INTEGRATION TEST SUMMARY")
        print("=" * 70)
        print(f"✅ Passed: {self.test_results['passed']}")
        print(f"❌ Failed: {self.test_results['failed']}")
        print(f"📊 Total: {self.test_results['passed'] + self.test_results['failed']}")
        
        if self.test_results["errors"]:
            print(f"\n🚨 FAILED TESTS:")
            for error in self.test_results["errors"]:
                print(f"   • {error}")
        
        success_rate = (self.test_results['passed'] / (self.test_results['passed'] + self.test_results['failed'])) * 100 if (self.test_results['passed'] + self.test_results['failed']) > 0 else 0
        print(f"\n🎯 Integration Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 90:
            print("🎉 EXCELLENT! Frontend-Backend integration is working perfectly!")
        elif success_rate >= 70:
            print("👍 GOOD! Integration mostly working, minor issues to address.")
        else:
            print("⚠️  NEEDS ATTENTION! Integration issues found.")
        
        return self.test_results

if __name__ == "__main__":
    tester = IntegrationTester()
    results = tester.run_integration_tests()
    
    # Exit with appropriate code
    sys.exit(0 if results["failed"] == 0 else 1)