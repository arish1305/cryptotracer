#!/usr/bin/env python3
"""
Comprehensive test script for CryptoTracer project
Tests backend API, WebSocket connections, and validates project structure
"""

import requests
import json
import asyncio
import websockets
import os
import sys
from datetime import datetime
import subprocess
import time

class CryptoTracerTester:
    def __init__(self):
        self.backend_url = "http://localhost:8000"
        self.ws_url = "ws://localhost:8000"
        self.test_addresses = [
            "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",  # Valid Ethereum address
            "0x8ba1f109551bD432803012645261713c1A61CB616",  # Another valid address
            "invalid_address",  # Invalid address for error testing
            "0x123"  # Too short address
        ]
        self.results = []

    def log_test(self, test_name, status, details=""):
        """Log test results"""
        result = {
            "test": test_name,
            "status": status,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.results.append(result)
        status_symbol = "✅" if status == "PASS" else "❌" if status == "FAIL" else "⚠️"
        print(f"{status_symbol} {test_name}: {status}")
        if details:
            print(f"   Details: {details}")

    def test_project_structure(self):
        """Test if all required files exist"""
        print("\n🔍 Testing Project Structure...")
        
        required_files = [
            "backend/main.py",
            "backend/requirements.txt",
            "backend/.env",
            "src/App.tsx",
            "src/pages/WalletTrace.tsx",
            "src/context/TraceContext.tsx",
            "package.json",
            "README.md"
        ]
        
        for file_path in required_files:
            if os.path.exists(file_path):
                self.log_test(f"File exists: {file_path}", "PASS")
            else:
                self.log_test(f"File exists: {file_path}", "FAIL", f"File not found: {file_path}")

    def test_backend_health(self):
        """Test if backend is running and healthy"""
        print("\n🏥 Testing Backend Health...")
        
        try:
            response = requests.get(f"{self.backend_url}/", timeout=5)
            if response.status_code == 200:
                data = response.json()
                if "message" in data:
                    self.log_test("Backend Health Check", "PASS", f"Response: {data['message']}")
                else:
                    self.log_test("Backend Health Check", "FAIL", "Invalid response format")
            else:
                self.log_test("Backend Health Check", "FAIL", f"Status code: {response.status_code}")
        except requests.exceptions.ConnectionError:
            self.log_test("Backend Health Check", "FAIL", "Backend not running on localhost:8000")
        except Exception as e:
            self.log_test("Backend Health Check", "FAIL", str(e))

    def test_api_endpoints(self):
        """Test API endpoints with various inputs"""
        print("\n🔌 Testing API Endpoints...")
        
        # Test valid addresses
        for address in self.test_addresses[:2]:  # Only test valid addresses
            try:
                response = requests.get(f"{self.backend_url}/api/track/{address}", timeout=30)
                if response.status_code == 200:
                    data = response.json()
                    required_fields = ["address", "balance", "totalTransactions", "riskScore", "riskLevel", "riskFlags", "transactions"]
                    missing_fields = [field for field in required_fields if field not in data]
                    
                    if not missing_fields:
                        self.log_test(f"API Track Valid Address ({address[:10]}...)", "PASS", 
                                    f"Balance: {data['balance']}, Transactions: {data['totalTransactions']}, Risk: {data['riskLevel']}")
                    else:
                        self.log_test(f"API Track Valid Address ({address[:10]}...)", "FAIL", 
                                    f"Missing fields: {missing_fields}")
                else:
                    self.log_test(f"API Track Valid Address ({address[:10]}...)", "FAIL", 
                                f"Status code: {response.status_code}")
            except Exception as e:
                self.log_test(f"API Track Valid Address ({address[:10]}...)", "FAIL", str(e))

        # Test invalid addresses
        for address in self.test_addresses[2:]:  # Test invalid addresses
            try:
                response = requests.get(f"{self.backend_url}/api/track/{address}", timeout=10)
                if response.status_code == 400:
                    self.log_test(f"API Track Invalid Address ({address})", "PASS", "Correctly rejected invalid address")
                else:
                    self.log_test(f"API Track Invalid Address ({address})", "FAIL", 
                                f"Should return 400, got {response.status_code}")
            except Exception as e:
                self.log_test(f"API Track Invalid Address ({address})", "FAIL", str(e))

    async def test_websocket_connection(self):
        """Test WebSocket real-time updates"""
        print("\n🔄 Testing WebSocket Connection...")
        
        test_address = self.test_addresses[0]
        try:
            uri = f"{self.ws_url}/ws/track/{test_address}"
            async with websockets.connect(uri, timeout=10) as websocket:
                self.log_test("WebSocket Connection", "PASS", "Successfully connected")
                
                # Wait for a real-time update (should come within 10 seconds)
                try:
                    message = await asyncio.wait_for(websocket.recv(), timeout=15)
                    data = json.loads(message)
                    
                    if "realTimeUpdate" in data and data["realTimeUpdate"]:
                        self.log_test("WebSocket Real-time Update", "PASS", 
                                    f"Received update: Balance={data.get('balance', 'N/A')}, Transactions={data.get('totalTransactions', 'N/A')}")
                    else:
                        self.log_test("WebSocket Real-time Update", "PASS", "Received data update")
                        
                except asyncio.TimeoutError:
                    self.log_test("WebSocket Real-time Update", "FAIL", "No message received within 15 seconds")
                    
        except Exception as e:
            self.log_test("WebSocket Connection", "FAIL", str(e))

    def test_environment_config(self):
        """Test environment configuration"""
        print("\n⚙️ Testing Environment Configuration...")
        
        # Check if .env file exists and has API key
        if os.path.exists("backend/.env"):
            try:
                with open("backend/.env", "r") as f:
                    content = f.read()
                    if "ETHERSCAN_API_KEY" in content and len(content.split("=")[1].strip()) > 10:
                        self.log_test("Etherscan API Key", "PASS", "API key found and appears valid")
                    else:
                        self.log_test("Etherscan API Key", "FAIL", "API key missing or too short")
            except Exception as e:
                self.log_test("Environment File", "FAIL", str(e))
        else:
            self.log_test("Environment File", "FAIL", ".env file not found")

    def test_dependencies(self):
        """Test if dependencies are properly installed"""
        print("\n📦 Testing Dependencies...")
        
        # Test Python dependencies
        try:
            import fastapi
            import uvicorn
            import requests as req_module
            from dotenv import load_dotenv
            self.log_test("Python Dependencies", "PASS", "All required Python packages found")
        except ImportError as e:
            self.log_test("Python Dependencies", "FAIL", f"Missing package: {e}")

        # Test Node.js dependencies (check if node_modules exists)
        if os.path.exists("node_modules"):
            self.log_test("Node.js Dependencies", "PASS", "node_modules directory found")
        else:
            self.log_test("Node.js Dependencies", "WARN", "node_modules not found - run 'npm install'")

    def test_api_performance(self):
        """Test API response times"""
        print("\n⚡ Testing API Performance...")
        
        test_address = self.test_addresses[0]
        try:
            start_time = time.time()
            response = requests.get(f"{self.backend_url}/api/track/{test_address}", timeout=30)
            end_time = time.time()
            
            response_time = end_time - start_time
            
            if response.status_code == 200:
                if response_time < 5:
                    self.log_test("API Response Time", "PASS", f"{response_time:.2f} seconds")
                elif response_time < 10:
                    self.log_test("API Response Time", "WARN", f"{response_time:.2f} seconds (slow)")
                else:
                    self.log_test("API Response Time", "FAIL", f"{response_time:.2f} seconds (too slow)")
            else:
                self.log_test("API Response Time", "FAIL", f"API returned {response.status_code}")
                
        except Exception as e:
            self.log_test("API Response Time", "FAIL", str(e))

    def test_data_validation(self):
        """Test data validation and format"""
        print("\n🔍 Testing Data Validation...")
        
        test_address = self.test_addresses[0]
        try:
            response = requests.get(f"{self.backend_url}/api/track/{test_address}", timeout=30)
            if response.status_code == 200:
                data = response.json()
                
                # Test address format
                if data["address"].startswith("0x") and len(data["address"]) == 42:
                    self.log_test("Address Format", "PASS", "Valid Ethereum address format")
                else:
                    self.log_test("Address Format", "FAIL", "Invalid address format")
                
                # Test balance format
                if "ETH" in data["balance"]:
                    self.log_test("Balance Format", "PASS", f"Balance: {data['balance']}")
                else:
                    self.log_test("Balance Format", "FAIL", "Balance should include 'ETH'")
                
                # Test risk score range
                if 0 <= data["riskScore"] <= 100:
                    self.log_test("Risk Score Range", "PASS", f"Risk score: {data['riskScore']}")
                else:
                    self.log_test("Risk Score Range", "FAIL", f"Risk score out of range: {data['riskScore']}")
                
                # Test risk level values
                valid_risk_levels = ["Low", "Medium", "High", "Critical"]
                if data["riskLevel"] in valid_risk_levels:
                    self.log_test("Risk Level Values", "PASS", f"Risk level: {data['riskLevel']}")
                else:
                    self.log_test("Risk Level Values", "FAIL", f"Invalid risk level: {data['riskLevel']}")
                    
        except Exception as e:
            self.log_test("Data Validation", "FAIL", str(e))

    def generate_report(self):
        """Generate test report"""
        print("\n📊 Test Report Summary")
        print("=" * 50)
        
        total_tests = len(self.results)
        passed_tests = len([r for r in self.results if r["status"] == "PASS"])
        failed_tests = len([r for r in self.results if r["status"] == "FAIL"])
        warning_tests = len([r for r in self.results if r["status"] == "WARN"])
        
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"⚠️ Warnings: {warning_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n❌ Failed Tests:")
            for result in self.results:
                if result["status"] == "FAIL":
                    print(f"  - {result['test']}: {result['details']}")
        
        if warning_tests > 0:
            print("\n⚠️ Warnings:")
            for result in self.results:
                if result["status"] == "WARN":
                    print(f"  - {result['test']}: {result['details']}")
        
        # Save detailed report
        with open("test_report.json", "w") as f:
            json.dump(self.results, f, indent=2)
        print(f"\n📄 Detailed report saved to: test_report.json")

    async def run_all_tests(self):
        """Run all tests"""
        print("🚀 Starting CryptoTracer Project Tests")
        print("=" * 50)
        
        self.test_project_structure()
        self.test_environment_config()
        self.test_dependencies()
        self.test_backend_health()
        self.test_api_endpoints()
        self.test_api_performance()
        self.test_data_validation()
        await self.test_websocket_connection()
        
        self.generate_report()

def main():
    """Main function"""
    tester = CryptoTracerTester()
    
    # Check if we're in the right directory
    if not os.path.exists("backend/main.py"):
        print("❌ Error: Please run this script from the project root directory")
        print("   Expected structure: backend/main.py should exist")
        sys.exit(1)
    
    # Run tests
    asyncio.run(tester.run_all_tests())

if __name__ == "__main__":
    main()