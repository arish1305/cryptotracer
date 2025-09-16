#!/usr/bin/env python3
"""
Windows-compatible test script for CryptoTracer project
"""

import requests
import json
import os
import sys
from datetime import datetime

def test_backend_health():
    """Test if backend is running"""
    print("Testing Backend Health...")
    try:
        response = requests.get("http://localhost:8000/", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"[PASS] Backend is running: {data.get('message', 'OK')}")
            return True
        else:
            print(f"[FAIL] Backend returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("[FAIL] Backend not running on localhost:8000")
        print("       Please start the backend with: cd backend && python main.py")
        return False
    except Exception as e:
        print(f"[FAIL] Error: {e}")
        return False

def test_api_with_real_address():
    """Test API with a real Ethereum address"""
    print("\nTesting API with real Ethereum address...")
    test_address = "0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
    
    try:
        print("Making API request...")
        response = requests.get(f"http://localhost:8000/api/track/{test_address}", timeout=30)
        if response.status_code == 200:
            data = response.json()
            print("[PASS] API Response successful")
            print(f"       Address: {data['address']}")
            print(f"       Balance: {data['balance']}")
            print(f"       Total Transactions: {data['totalTransactions']}")
            print(f"       Risk Score: {data['riskScore']}")
            print(f"       Risk Level: {data['riskLevel']}")
            print(f"       Risk Flags: {len(data['riskFlags'])} flags")
            print(f"       Transactions: {len(data['transactions'])} transactions")
            
            # Check if we're getting real data or mock data
            if data['balance'] == "2.340000 ETH" and data['totalTransactions'] == 45:
                print("[WARN] Receiving mock data - API key might not be working")
            else:
                print("[PASS] Receiving real blockchain data")
            
            return True
        else:
            print(f"[FAIL] API returned status {response.status_code}")
            try:
                error_data = response.json()
                print(f"       Error: {error_data}")
            except:
                print(f"       Response: {response.text}")
            return False
    except Exception as e:
        print(f"[FAIL] Error: {e}")
        return False

def test_invalid_address():
    """Test API with invalid address"""
    print("\nTesting API with invalid address...")
    invalid_address = "invalid_address"
    
    try:
        response = requests.get(f"http://localhost:8000/api/track/{invalid_address}", timeout=10)
        if response.status_code == 400:
            print("[PASS] API correctly rejects invalid address")
            return True
        else:
            print(f"[FAIL] Expected status 400, got {response.status_code}")
            return False
    except Exception as e:
        print(f"[FAIL] Error: {e}")
        return False

def check_project_structure():
    """Check if all required files exist"""
    print("\nChecking Project Structure...")
    
    required_files = [
        "backend/main.py",
        "backend/requirements.txt", 
        "backend/.env",
        "src/App.tsx",
        "src/pages/WalletTrace.tsx",
        "package.json"
    ]
    
    all_good = True
    for file_path in required_files:
        if os.path.exists(file_path):
            print(f"[PASS] {file_path}")
        else:
            print(f"[FAIL] {file_path} - MISSING")
            all_good = False
    
    return all_good

def check_environment():
    """Check environment configuration"""
    print("\nChecking Environment Configuration...")
    
    if os.path.exists("backend/.env"):
        try:
            with open("backend/.env", "r") as f:
                content = f.read()
                if "ETHERSCAN_API_KEY" in content:
                    api_key = content.split("ETHERSCAN_API_KEY=")[1].split("\n")[0].strip()
                    if len(api_key) > 10:
                        print(f"[PASS] Etherscan API key found: {api_key[:10]}...")
                        return True
                    else:
                        print("[FAIL] API key too short or missing")
                        return False
                else:
                    print("[FAIL] ETHERSCAN_API_KEY not found in .env")
                    return False
        except Exception as e:
            print(f"[FAIL] Error reading .env: {e}")
            return False
    else:
        print("[FAIL] .env file not found")
        return False

def check_dependencies():
    """Check if required Python packages are installed"""
    print("\nChecking Python Dependencies...")
    
    required_packages = ['fastapi', 'uvicorn', 'requests', 'python-dotenv']
    all_good = True
    
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"[PASS] {package}")
        except ImportError:
            print(f"[FAIL] {package} - NOT INSTALLED")
            all_good = False
    
    return all_good

def main():
    """Main test function"""
    print("CryptoTracer Project Test Suite")
    print("=" * 40)
    
    # Check if we're in the right directory
    if not os.path.exists("backend/main.py"):
        print("[FAIL] Error: Please run this script from the project root directory")
        print("       Expected: backend/main.py should exist")
        sys.exit(1)
    
    tests_passed = 0
    total_tests = 6
    
    # Run tests
    if check_project_structure():
        tests_passed += 1
    
    if check_environment():
        tests_passed += 1
    
    if check_dependencies():
        tests_passed += 1
    
    if test_backend_health():
        tests_passed += 1
        
        if test_api_with_real_address():
            tests_passed += 1
        
        if test_invalid_address():
            tests_passed += 1
    else:
        print("Skipping API tests - backend not running")
    
    # Summary
    print("\n" + "=" * 40)
    print(f"Test Results: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("[PASS] All tests passed! Project is working correctly.")
    elif tests_passed >= 4:
        print("[WARN] Most tests passed. Check warnings above.")
    else:
        print("[FAIL] Multiple tests failed. Please check the issues above.")
    
    print("\nNext steps:")
    print("1. Start backend: cd backend && python main.py")
    print("2. Start frontend: npm run dev")
    print("3. Open browser: http://localhost:5173")
    print("4. Test wallet tracing functionality")
    
    # Additional troubleshooting info
    if tests_passed < total_tests:
        print("\nTroubleshooting:")
        print("- Make sure you're in the project root directory")
        print("- Install Python dependencies: cd backend && pip install -r requirements.txt")
        print("- Install Node.js dependencies: npm install")
        print("- Check if .env file has valid ETHERSCAN_API_KEY")
        print("- Start backend server before running tests")

if __name__ == "__main__":
    main()