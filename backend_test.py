import requests
import sys
import json
from datetime import datetime

class ExpenseTrackerAPITester:
    def __init__(self, base_url="https://expense-genius-63.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_ids = {
            'friends': [],
            'income': [],
            'expenses': [],
            'splits': []
        }

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {endpoint}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and '_id' in response_data:
                        return success, response_data
                    return success, response_data
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                if response.status_code >= 400:
                    try:
                        error_data = response.json()
                        print(f"   Error: {error_data}")
                    except:
                        print(f"   Error text: {response.text}")

            return success, {}

        except Exception as e:
            print(f"❌ Failed - Network Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "/api", 200)

    def test_dashboard_summary(self):
        """Test dashboard summary"""
        return self.run_test("Dashboard Summary", "GET", "/api/dashboard/summary", 200)

    def test_create_friend(self, name, phone=""):
        """Test creating a friend"""
        success, response = self.run_test(
            f"Create Friend - {name}",
            "POST",
            "/api/friends",
            201,
            data={"name": name, "phone": phone}
        )
        if success and response.get('_id'):
            self.created_ids['friends'].append(response['_id'])
        return success, response

    def test_get_friends(self):
        """Test getting friends list"""
        return self.run_test("Get Friends List", "GET", "/api/friends", 200)

    def test_create_income(self, amount, source, notes=""):
        """Test creating income"""
        success, response = self.run_test(
            f"Create Income - ₹{amount}",
            "POST",
            "/api/income",
            201,
            data={"amount": amount, "source": source, "notes": notes}
        )
        if success and response.get('_id'):
            self.created_ids['income'].append(response['_id'])
        return success, response

    def test_get_income(self):
        """Test getting income list"""
        return self.run_test("Get Income List", "GET", "/api/income", 200)

    def test_create_expense(self, amount, category, description):
        """Test creating expense"""
        success, response = self.run_test(
            f"Create Expense - ₹{amount}",
            "POST",
            "/api/expenses",
            201,
            data={"amount": amount, "category": category, "description": description}
        )
        if success and response.get('_id'):
            self.created_ids['expenses'].append(response['_id'])
        return success, response

    def test_get_expenses(self):
        """Test getting expenses list"""
        return self.run_test("Get Expenses List", "GET", "/api/expenses", 200)

    def test_split_expense(self, total_amount, friend_ids, description):
        """Test splitting expense"""
        success, response = self.run_test(
            f"Split Expense - ₹{total_amount}",
            "POST",
            "/api/split",
            201,
            data={
                "totalAmount": total_amount,
                "friendIds": friend_ids,
                "description": description
            }
        )
        return success, response

    def test_get_splits(self):
        """Test getting splits list"""
        return self.run_test("Get Splits List", "GET", "/api/split", 200)

    def test_ai_assistant(self, message):
        """Test AI assistant command"""
        print(f"\n🤖 Testing AI Assistant with: '{message}'")
        success, response = self.run_test(
            "AI Assistant Command",
            "POST",
            "/api/ai/command",
            200,
            data={"message": message}
        )
        if success:
            print(f"   AI Response: {response.get('message', 'No message')}")
        return success, response

    def cleanup_created_data(self):
        """Clean up created test data"""
        print(f"\n🧹 Cleaning up test data...")
        
        # Delete friends
        for friend_id in self.created_ids['friends']:
            try:
                requests.delete(f"{self.base_url}/api/friends/{friend_id}")
                print(f"   Deleted friend: {friend_id}")
            except:
                pass

    def run_full_test_suite(self):
        """Run complete test suite"""
        print("🚀 Starting AI Smart Expense Tracker API Tests")
        print("=" * 60)

        # Basic connectivity
        success, _ = self.test_root_endpoint()
        if not success:
            print("❌ Root API endpoint failed - cannot continue")
            return False

        # Dashboard (before any data)
        self.test_dashboard_summary()

        # Friends management
        print(f"\n📱 Testing Friends Management")
        friend1_success, friend1_data = self.test_create_friend("Vraj", "9876543210")
        friend2_success, friend2_data = self.test_create_friend("Sujal", "8765432109")
        friend3_success, friend3_data = self.test_create_friend("Jils")
        
        self.test_get_friends()

        # Income management
        print(f"\n💰 Testing Income Management")
        self.test_create_income(5000, "Father", "Pocket money")
        self.test_create_income(2000, "Mother", "Birthday gift")
        self.test_get_income()

        # Expense management
        print(f"\n💳 Testing Expense Management")
        self.test_create_expense(200, "Food", "Lunch at cafe")
        self.test_create_expense(150, "Travel", "Bus fare")
        self.test_create_expense(300, "Study", "Books")
        self.test_get_expenses()

        # Split expense (if friends were created successfully)
        if friend1_success and friend2_success and friend3_success:
            print(f"\n🔀 Testing Split Expense")
            friend_ids = [friend1_data.get('_id'), friend2_data.get('_id'), friend3_data.get('_id')]
            if all(friend_ids):
                self.test_split_expense(160, friend_ids, "Vadapav")
                self.test_get_splits()

        # AI Assistant tests
        print(f"\n🤖 Testing AI Assistant")
        self.test_ai_assistant("My father gave me 3000 rupees")
        self.test_ai_assistant("I spent 250 on food")
        if friend1_success and friend2_success:
            self.test_ai_assistant("I ate pizza with Vraj and Sujal for 180 rupees and I paid")

        # Dashboard (after data creation)
        print(f"\n📊 Testing Updated Dashboard")
        self.test_dashboard_summary()

        # Print final results
        print(f"\n" + "=" * 60)
        print(f"🎯 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")

        if success_rate >= 80:
            print("✅ API Testing Completed Successfully!")
        else:
            print("⚠️  Some API endpoints need attention")

        return success_rate >= 80

def main():
    tester = ExpenseTrackerAPITester()
    
    try:
        success = tester.run_full_test_suite()
        return 0 if success else 1
    finally:
        tester.cleanup_created_data()

if __name__ == "__main__":
    sys.exit(main())